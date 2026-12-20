import type { Prisma } from '@prisma/client'
import type { z } from 'zod'
import { error } from './db.js'
import type { replyInput, sendInput } from './network-contract.js'
import {
  allowed,
  available,
  both,
  expires,
  permitted,
  reserved,
  requireAccess,
  resolveBody,
  type Tx,
  type Shared,
} from './network-policy.js'

const actionable = ['request', 'task', 'appointment', 'help']
export async function publish(tx: Tx, userId: string, x: z.infer<typeof sendInput>) {
  const links = await tx.support.findMany({ where: { id: { in: x.links } } })
  requireAccess(links.length === x.links.length)
  const reversed = x.body.kind === 'moment' && links[0].partnerId === userId
  if (reversed || ['task', 'moment'].includes(x.body.kind)) requireAccess(links.length === 1)
  const ownerId = reversed ? links[0].ownerId : userId
  const b = await resolveBody(tx, ownerId, x.body)
  for (const l of links) requireAccess(l.ownerId === ownerId && available(l) && allowed(b, l.scopes))
  const prior = await tx.networkItem.findUnique({ where: { id: x.id }, include: { deliveries: true } })
  if (prior) {
    requireAccess(prior.ownerId === ownerId && prior.kind === b.kind)
    if (!x.version) return { ok: true, id: x.id, duplicate: true }
    requireAccess(
      !reversed && prior.kind !== 'moment' && prior.status === 'open' && prior.version === x.version,
    )
  } else requireAccess(!x.version)
  const body = reversed ? { ...b, fromPartner: true } : b
  if (x.minutes === 'keep') requireAccess(prior?.expires && +prior.expires > Date.now())
  const data = { body, expires: x.minutes === 'keep' ? prior!.expires : expires(x.minutes, b.kind) }
  if (data.expires && b.kind === 'moment' && Date.parse(b.opens) >= +data.expires)
    throw error(400, 'Escolha uma validade posterior à abertura.')
  if (prior) {
    await tx.networkItem.update({
      where: { id: x.id, version: x.version },
      data: { ...data, version: { increment: 1 } },
    })
    for (const old of prior.deliveries)
      if (!x.links.includes(old.linkId)) {
        await tx.networkDelivery.update({
          where: { itemId_linkId: { itemId: x.id, linkId: old.linkId } },
          data: { scopes: [], version: { increment: 1 } },
        })
        const previous = await tx.support.findUniqueOrThrow({ where: { id: old.linkId } })
        if (previous.cycle === old.cycle) await both(tx, previous, 'privacy', 'removed', x.id)
      }
  } else await tx.networkItem.create({ data: { id: x.id, ownerId, kind: b.kind, ...data } })
  for (const l of links) {
    const key = { itemId: x.id, linkId: l.id }
    const current = { cycle: l.cycle, scopes: l.scopes }
    await tx.networkDelivery.upsert({
      where: { itemId_linkId: key },
      create: { ...key, ...current },
      update: {
        ...current,
        answer: null,
        received: null,
        seen: null,
        state: 'sent',
        version: { increment: 1 },
      },
    })
    await both(tx, l, b.kind, prior ? 'updated' : 'sent', x.id)
  }
  return { ok: true, id: x.id }
}

export async function respond(tx: Tx, userId: string, x: z.infer<typeof replyInput>) {
  const k = { itemId: x.id, linkId: x.link }
  const d = await tx.networkDelivery.findUniqueOrThrow({
    where: { itemId_linkId: k },
    include: { link: true, item: { include: { deliveries: true } } },
  })
  const { item, link: l } = d
  const mine = l.ownerId === userId
  requireAccess(mine || l.partnerId === userId)
  const b = item.body as Shared & { fromPartner?: boolean; favorite?: boolean }
  const sender = b.fromPartner ? !mine : mine
  if (x.op === 'cancel' || x.op === 'finish') {
    requireAccess(
      sender &&
        item.status === 'open' &&
        item.version === x.version &&
        (!b.fromPartner || permitted(l, d, item)),
    )
    const status = x.op === 'cancel' ? (b.kind === 'moment' ? 'deleted' : 'cancelled') : 'done'
    await tx.networkItem.update({
      where: { id: x.id, version: x.version },
      data: {
        status,
        version: { increment: 1 },
        ...(status === 'deleted' ? { body: { kind: 'moment' } } : {}),
      },
    })
    const links = await tx.support.findMany({
      where: { ownerId: l.ownerId, id: { in: item.deliveries.map((r) => r.linkId) } },
    })
    for (const other of links)
      if (
        permitted(
          other,
          item.deliveries.find((r) => r.linkId === other.id)!,
          item,
        )
      )
        await both(tx, other, item.kind, status, x.id)
    return { ok: true }
  }
  requireAccess(!sender && permitted(l, d, item) && item.status === 'open')
  if (b.kind === 'moment') requireAccess(Date.parse(b.opens) <= Date.now())
  const data: Prisma.NetworkDeliveryUpdateInput = {}
  if (x.op === 'received' || x.op === 'seen') {
    if ((x.op === 'received' && d.received) || (x.op === 'seen' && d.seen)) return { ok: true }
    requireAccess(d.version === x.version)
    data.received = d.received || new Date()
    if (x.op === 'seen') data.seen = new Date()
  } else {
    if (d.version !== x.version) throw error(409, 'Resposta já registrada ou alterada.')
    data.version = { increment: 1 }
    switch (x.op) {
      case 'answer':
        requireAccess(
          actionable.includes(item.kind) &&
            x.state &&
            d.state !== 'done' &&
            (!['custom', 'later'].includes(x.state) || x.message),
        )
        if (d.state === x.state && d.answer === (x.message || null)) return { ok: true }
        if (x.state === 'done') requireAccess(['accepted', 'started', 'going', 'call'].includes(d.state))
        Object.assign(data, {
          state: x.state,
          answer: x.message || null,
          received: d.received || new Date(),
          seen: d.seen || new Date(),
        })
        break
      case 'favorite':
        requireAccess(b.kind === 'moment')
        data.favorite = !d.favorite
        break
      case 'reserve':
      case 'release':
        requireAccess(b.kind === 'wish')
        if (x.op === 'release') requireAccess(d.state === 'reserved')
        else if (await reserved(tx, item)) throw error(409, 'Presente reservado.')
        data.state = x.op === 'reserve' ? 'reserved' : 'sent'
        break
    }
  }
  await tx.networkDelivery.update({ where: { itemId_linkId: k, version: x.version }, data })
  if (x.op === 'answer' || x.op === 'seen' || x.op === 'received')
    await both(
      tx,
      l,
      x.op === 'answer' ? 'response' : item.kind,
      x.op === 'answer' ? x.state! : x.op,
      item.id,
    )
  return { ok: true }
}

// O aceite vale para a data revisada. A etapa SUS nunca é copiada para o corpo.
export async function syncAppointments(
  tx: Tx,
  ownerId: string,
  stepId: string,
  date: string | null,
  status: 'open' | 'cancelled' | 'done',
) {
  const rows = await tx.networkItem.findMany({
    where: { ownerId, kind: 'appointment', status: 'open', body: { path: ['step'], equals: stepId } },
    include: { deliveries: { include: { link: true } } },
  })
  for (const item of rows) {
    const body = { ...(item.body as Prisma.JsonObject) }
    if (status === 'open') {
      body.date = date
      delete body.time
    }
    await tx.networkItem.update({
      where: { id: item.id, version: item.version },
      data: { status, body, version: { increment: 1 } },
    })
    if (status === 'open')
      await tx.networkDelivery.updateMany({
        where: { itemId: item.id },
        data: {
          received: null,
          seen: null,
          answer: null,
          state: 'sent',
          version: { increment: 1 },
        },
      })
    for (const d of item.deliveries) {
      if (permitted(d.link, d, item))
        await both(tx, d.link, 'appointment', status === 'open' ? 'updated' : status, item.id)
    }
  }
}
