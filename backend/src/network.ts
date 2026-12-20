import { sharedDevices } from './devices.js'
import { createHash, randomBytes } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { Prisma, type Support } from '@prisma/client'
import QRCode from 'qrcode'
import { account } from './auth.js'
import { db, error } from './db.js'
import {
  accessInput,
  connectInput,
  feedInput,
  sendInput,
  replyInput,
  drillInput,
} from './network-contract.js'
import { available, both, notice, projection, requireAccess, trainingOn, type Tx } from './network-policy.js'
import { publish, respond } from './network-items.js'
import { drill, trainingFeed } from './network-training.js'

const digest = (code: string) => createHash('sha256').update(code).digest('hex')
const limit = { config: { rateLimit: { max: 12, timeWindow: '1 minute' } } }
const include = {
  owner: { select: { profile: { select: { nick: true } } } },
  partner: { select: { profile: { select: { nick: true } }, email: true } },
}
const write = async <T>(fn: (tx: Tx) => Promise<T>) => {
  try {
    return await db.$transaction(fn, { isolationLevel: 'Serializable' })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2034')
      throw error(409, 'Atualização simultânea. Confira a rede novamente.')
    throw e
  }
}
const revoke = {
  status: 'REVOKED' as const,
  confirmed: false,
  paused: false,
  scopes: [],
  cycle: { increment: 1 },
  version: { increment: 1 },
  request: Prisma.DbNull,
  until: null,
  response: null,
  demoOffered: null,
  demoJoined: null,
}
async function changeAccess(tx: Tx, l: Support, keep: string[]) {
  const grants = await tx.networkDelivery.findMany({ where: { linkId: l.id, cycle: l.cycle } })
  for (const d of grants) {
    const scopes = d.scopes.filter((k) => keep.includes(k))
    if (scopes.length !== d.scopes.length)
      await tx.networkDelivery.update({
        where: { itemId_linkId: { itemId: d.itemId, linkId: d.linkId } },
        data: {
          scopes,
          version: { increment: 1 },
          ...(d.state === 'reserved' && !scopes.includes('wishes') ? { state: 'sent' } : {}),
        },
      })
  }
  if (!keep.includes('glucose'))
    await tx.trainingAlert.updateMany({ where: { linkId: l.id, cycle: l.cycle }, data: { showValue: false } })
}
export function network(app: FastifyInstance) {
  app.post('/api/network/connect', limit, async (req) => {
    const u = await account(req),
      x = connectInput.parse(req.body)
    if (x.op === 'create' || x.op === 'cancel') {
      requireAccess(u.role === 'USER')
      const code = randomBytes(12).toString('hex')
      const result = await write(async (tx) => {
        const old = x.op === 'cancel' ? x.id : x.replace
        if (old) {
          const r = await tx.supportCode.updateMany({
            where: { id: old, ownerId: u.id, closed: null },
            data: { closed: new Date() },
          })
          requireAccess(r.count)
        }
        if (x.op === 'cancel') return null
        const expires = new Date(Date.now() + 86400000)
        const created = await tx.supportCode.create({
          data: { ownerId: u.id, relation: x.relation, digest: digest(code), scopes: x.scopes, expires },
        })
        return { id: created.id, expires }
      })
      if (!result) return { ok: true }
      const url = (process.env.APP_ORIGIN || 'http://localhost:3000') + '/#convite=' + code
      return { ...result, code, url, qr: await QRCode.toDataURL(url, { margin: 3, width: 270 }) }
    }
    return write(async (tx) => {
      const c = await tx.supportCode.findFirst({
        where: { digest: digest(x.code), closed: null, expires: { gt: new Date() } },
        include: { owner: { select: { role: true, profile: { select: { nick: true } } } } },
      })
      requireAccess(c && c.owner.role === 'USER' && c.ownerId !== u.id)
      if (x.op === 'inspect')
        return { nick: c.owner.profile?.nick, relation: c.relation, scopes: c.scopes, expires: c.expires }
      const pair = { ownerId: c.ownerId, partnerId: u.id }
      const prev = await tx.support.findUnique({ where: { ownerId_partnerId: pair } })
      requireAccess(!prev || ['DECLINED', 'REVOKED'].includes(prev.status))
      const used = await tx.supportCode.updateMany({
        where: { id: c.id, closed: null, expires: { gt: new Date() } },
        data: { closed: new Date() },
      })
      requireAccess(used.count)
      const data = {
        managed: true,
        status: 'ACCEPTED' as const,
        relation: c.relation,
        scopes: c.scopes,
        confirmed: false,
        expires: null,
        paused: false,
        demoOffered: null,
        demoJoined: null,
        request: Prisma.DbNull,
        response: null,
        until: null,
      }
      const l = await tx.support.upsert({
        where: { ownerId_partnerId: pair },
        create: { ...pair, ...data },
        update: { ...data, version: { increment: 1 }, cycle: { increment: 1 } },
      })
      await both(tx, l, 'invite', 'accepted')
      return { id: l.id }
    })
  })
  app.post('/api/network/access', async (req) => {
    const u = await account(req),
      x = accessInput.parse(req.body)
    return write(async (tx) => {
      if (x.op === 'read') {
        await tx.networkNotice.updateMany({
          where: { userId: u.id, id: x.id, seen: null },
          data: { seen: new Date() },
        })
      } else if (x.op === 'preferences') {
        await tx.user.update({ where: { id: u.id }, data: { networkPrefs: x } })
      } else if (x.op === 'all') {
        requireAccess(u.role === 'USER')
        const links = await tx.support.findMany({
          where: { ownerId: u.id, status: { in: ['ACCEPTED', 'PENDING'] } },
        })
        await tx.supportCode.updateMany({
          where: { ownerId: u.id, closed: null },
          data: { closed: new Date() },
        })
        await tx.support.updateMany({
          where: { ownerId: u.id, status: { in: ['ACCEPTED', 'PENDING'] } },
          data: revoke,
        })
        for (const l of links) await both(tx, l, 'privacy', 'revoke')
      } else {
        const l = await tx.support.findFirst({
          where: {
            id: x.id,
            version: x.version,
            status: 'ACCEPTED',
            OR: [{ ownerId: u.id }, { partnerId: u.id }],
          },
        })
        requireAccess(l)
        const mine = l.ownerId === u.id
        const data: Prisma.SupportUpdateInput = { version: { increment: 1 } }
        switch (x.op) {
          case 'revoke':
            Object.assign(data, revoke)
            break
          case 'policy':
            requireAccess(mine && u.role === 'USER')
            if (x.minutes === 'keep') requireAccess(l.expires && +l.expires > Date.now())
            await changeAccess(tx, l, l.expires && +l.expires <= Date.now() ? [] : x.scopes)
            Object.assign(data, {
              managed: true,
              confirmed: true,
              paused: false,
              relation: x.relation,
              scopes: x.scopes,
              expires:
                x.minutes === 'keep'
                  ? l.expires
                  : x.minutes
                    ? new Date(Date.now() + 60000 * x.minutes)
                    : null,
              request: Prisma.DbNull,
              response: null,
              until: null,
            })
            if (!x.scopes.includes('alerts') || !available(l))
              Object.assign(data, { demoOffered: null, demoJoined: null })
            break
          case 'pause':
          case 'resume':
            requireAccess(mine && l.confirmed)
            Object.assign(data, { paused: x.op === 'pause', demoOffered: null, demoJoined: null })
            break
          case 'offer':
          case 'join':
          case 'leave':
            requireAccess(trainingOn() && available(l) && l.scopes.includes('alerts'))
            if (x.op === 'offer') {
              requireAccess(mine)
              data.demoOffered = new Date(Date.now() + 3600000)
              data.demoJoined = null
            }
            if (x.op === 'join') {
              requireAccess(!mine && l.demoOffered && +l.demoOffered > Date.now() && !l.demoJoined)
              data.demoJoined = l.demoOffered
            }
            if (x.op === 'leave') {
              data.demoOffered = null
              data.demoJoined = null
            }
        }
        await tx.support.update({ where: { id: l.id, version: x.version }, data })
        await both(tx, l, ['offer', 'join', 'leave'].includes(x.op) ? 'simulation' : 'privacy', x.op)
      }
      return { ok: true }
    })
  })
  app.post('/api/network/items', async (req) => {
    const u = await account(req),
      x = sendInput.parse(req.body)
    requireAccess(u.role === 'USER' || x.body.kind === 'moment')
    return write((tx) => publish(tx, u.id, x))
  })
  app.post('/api/network/reply', async (req) => {
    const u = await account(req),
      x = replyInput.parse(req.body)
    return write((tx) => respond(tx, u.id, x))
  })
  if (trainingOn())
    app.post('/api/network/training', async (req) => {
      const u = await account(req),
        x = drillInput.parse(req.body)
      return write((tx) => drill(tx, u.id, x))
    })
  app.get('/api/network', async (req) => {
    const u = await account(req),
      q = feedInput.parse(req.query)
    return db.$transaction(
      async (tx) => {
        const links = await tx.support.findMany({
          where: { OR: [{ ownerId: u.id }, { partnerId: u.id }] },
          include,
          orderBy: { id: 'asc' },
        })
        const roster = links.map((l) => {
          const mine = l.ownerId === u.id
          return {
            id: l.id,
            mine,
            managed: l.managed,
            version: l.version,
            status: l.status,
            active: available(l),
            confirmed: l.confirmed,
            paused: l.paused,
            expires: l.expires,
            ...(['PENDING', 'ACCEPTED'].includes(l.status)
              ? {
                  nick: (mine ? l.partner : l.owner).profile?.nick,
                  relation: l.relation,
                  scopes: l.scopes,
                  ...(mine && l.status === 'ACCEPTED' && !l.confirmed ? { identity: l.partner.email } : {}),
                  ...(trainingOn() ? { offer: l.demoOffered, joined: l.demoJoined } : {}),
                }
              : {}),
          }
        })
        const codes = await tx.supportCode.findMany({
          where: { ownerId: u.id, closed: null, expires: { gt: new Date() } },
          select: { id: true, relation: true, expires: true },
          orderBy: { expires: 'desc' },
          take: 30,
        })
        const notices = await tx.networkNotice.findMany({
          where: { userId: u.id },
          orderBy: [{ at: 'desc' }, { id: 'desc' }],
          take: 30,
          skip: (q.page - 1) * 30,
          select: {
            id: true,
            category: true,
            action: true,
            at: true,
            linkId: true,
            itemId: true,
            seen: true,
          },
        })
        const base = { links: roster, codes, notices, prefs: u.networkPrefs, training: trainingOn() }
        const focus = q.preview || q.link
        const l = links.find((a) => a.id === focus)
        const skip = (q.page - 1) * 30
        if (focus) {
          requireAccess(l && (q.preview ? l.ownerId === u.id : l.partnerId === u.id))
          if (!available(l)) return { ...base, items: [], alerts: [] }
          const items = await tx.networkItem.findMany({
            where: {
              ownerId: l.ownerId,
              deliveries: { some: { linkId: l.id, cycle: l.cycle } },
              status: { not: 'deleted' },
              OR: [{ expires: null }, { expires: { gt: new Date() } }],
            },
            include: { deliveries: true },
            orderBy: [{ changed: 'desc' }, { id: 'asc' }],
            take: 31,
            skip,
          })
          const visible = []
          for (const item of items.slice(0, 30)) {
            const d = item.deliveries.find((r) => r.linkId === l.id)!
            const view = await projection(tx, l, d, item, !!q.preview)
            if (view) visible.push(view)
          }
          const alerts = await trainingFeed(tx, [l], false)
          const deviceReadings = await sharedDevices(tx, l)
          if (!q.preview && (visible.length || alerts.length || deviceReadings.length)) {
            const action = 'network.view.' + l.id
            const last = await tx.access.findFirst({
              where: { userId: l.ownerId, action, at: { gt: new Date(Date.now() - 60000) } },
            })
            if (!last) await tx.access.create({ data: { userId: l.ownerId, action } })
          }
          return {
            ...base,
            items: visible,
            ...(deviceReadings.length ? { deviceReadings } : {}),
            more: items.length > 30,
            alerts,
          }
        }
        const items = await tx.networkItem.findMany({
          where: {
            ownerId: u.id,
            status: { not: 'deleted' },
            ...(q.summary ? { kind: 'help', status: 'open' } : {}),
          },
          include: { deliveries: true },
          orderBy: [{ changed: 'desc' }, { id: 'asc' }],
          take: 31,
          skip,
        })
        const access = q.summary
          ? []
          : await tx.access.findMany({
              where: { userId: u.id, action: { startsWith: 'network.view.' } },
              select: { at: true, action: true },
              orderBy: { at: 'desc' },
              take: 20,
              skip: (q.page - 1) * 20,
            })
        return {
          ...base,
          access,
          more: items.length > 30,
          items: items.slice(0, 30).flatMap(({ ownerId, deliveries, ...item }) => {
            const b = item.body as Prisma.JsonObject
            const d = deliveries[0]
            if (b.fromPartner) {
              if (!d) return []
              const l = links.find((r) => r.id === d.linkId)
              if (
                !l ||
                !available(l) ||
                l.cycle !== d.cycle ||
                !d.scopes.includes('moments') ||
                !l.scopes.includes('moments') ||
                (item.expires && +item.expires <= Date.now()) ||
                Date.parse(String(b.opens)) > Date.now()
              )
                return []
            }
            return [
              {
                ...item,
                link: d?.linkId,
                ...(b.fromPartner ? { favorite: d.favorite, link: d.linkId, version: d.version } : {}),
                deliveries: deliveries
                  .filter(
                    (g) => g.scopes.length && links.some((l) => l.id === g.linkId && l.cycle === g.cycle),
                  )
                  .map(({ state, answer, received, seen, linkId, version }) => ({
                    state: state === 'reserved' ? 'sent' : state,
                    answer,
                    received,
                    seen,
                    link: linkId,
                    version: item.kind === 'wish' ? 1 : version,
                  })),
              },
            ]
          }),
          alerts: q.summary
            ? []
            : await trainingFeed(
                tx,
                links.filter((l) => l.ownerId === u.id),
                true,
              ),
        }
      },
      { isolationLevel: 'RepeatableRead' },
    )
  })
}
