import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import pg from 'pg'

const tables = [
  'User', 'Session', 'Profile', 'Preferences', 'Consent', 'ConsentDecision', 'Journal',
  'Symptom', 'Period', 'Result', 'Appointment', 'Attachment', 'SusJourney', 'SusStep', 'SusChange',
  'SusFavorite', 'SusBarrier', 'Dignity', 'Support', 'SupportCode', 'Access', 'NetworkItem',
  'NetworkDelivery', 'NetworkNotice', 'TrainingAlert', 'Garden', 'DeviceReading',
]
const relations = tables.map((name) => 'public."' + name + '"')
async function identity(client) {
  return (await client.query(`SELECT current_database() AS database,
    inet_server_addr()::text AS address, inet_server_port() AS port,
    (SELECT oid::text FROM pg_database WHERE datname = current_database()) AS oid`)).rows[0]
}
async function inventory(client) {
  const counts = (await client.query('SELECT ' + relations.map((table, i) =>
    '(SELECT count(*)::text FROM ' + table + ') AS c' + i).join(', '))).rows[0]
  const roles = (await client.query('SELECT role, count(*)::text AS count FROM public."User" GROUP BY role ORDER BY role')).rows
  return { tables: Object.fromEntries(tables.map((name, i) => [name, Number(counts['c' + i])])), roles }
}
async function digestAccounts(client) {
  const { rows } = await client.query('SELECT id, revision FROM public."User" ORDER BY id')
  return createHash('sha256').update(JSON.stringify(rows)).digest('hex')
}
async function checksum(path) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  return hash.digest('hex')
}
function restoreBackup(path, destination) {
  const url = new URL(destination)
  const result = spawnSync('pg_restore', ['--single-transaction', '--exit-on-error', '--no-owner', '--no-privileges', '--dbname', decodeURIComponent(url.pathname.slice(1)), path], {
    env: { ...process.env, PGHOST: url.hostname, PGPORT: url.port || '5432', PGUSER: decodeURIComponent(url.username),
      PGPASSWORD: decodeURIComponent(url.password), PGSSLMODE: url.searchParams.get('sslmode') || 'prefer' },
    stdio: 'ignore',
  })
  if (result.status !== 0) throw Error('O pg_restore falhou. Confira o arquivo, o destino e a disponibilidade da ferramenta.')
}
const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right)
async function main() {
  const mode = process.argv[2] || '--dry-run'
  if (!['--dry-run', '--apply'].includes(mode) || process.argv.length > 3)
    throw Error('Use --dry-run ou --apply.')
  if (!process.env.HERA_CLEANUP_DATABASE_URL) throw Error('Defina HERA_CLEANUP_DATABASE_URL explicitamente.')
  const source = new pg.Client({ connectionString: process.env.HERA_CLEANUP_DATABASE_URL, connectionTimeoutMillis: 4000 })
  let restored
  try {
    await source.connect()
    const target = await identity(source)
    await source.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const summary = await inventory(source)
    const signature = await digestAccounts(source)
    await source.query('COMMIT')
    console.log(JSON.stringify({ mode, database: target.database, ...summary }, null, 2))
    if (mode === '--dry-run') return
    if (process.env.HERA_CLEANUP_CONFIRM !== 'EXCLUIR-CONTAS:' + target.database)
      throw Error('A confirmação explícita precisa corresponder ao nome do banco.')
    const path = process.env.HERA_CLEANUP_BACKUP
    const destination = process.env.HERA_CLEANUP_RESTORE_URL
    if (!path || !destination || !process.env.HERA_CLEANUP_BACKUP_SHA256)
      throw Error('Informe backup, SHA-256 e banco de restauração dedicado.')
    if (!(await stat(path)).isFile() || await checksum(path) !== process.env.HERA_CLEANUP_BACKUP_SHA256)
      throw Error('O arquivo de backup não corresponde ao SHA-256 esperado.')
    restored = new pg.Client({ connectionString: destination, connectionTimeoutMillis: 4000 })
    await restored.connect()
    const recovery = await identity(restored)
    if (recovery.database === target.database || !recovery.database.endsWith('_restore_test'))
      throw Error('Use um banco descartável de restauração com sufixo _restore_test.')
    const existing = await restored.query("SELECT count(*)::int AS count FROM pg_tables WHERE schemaname = 'public'")
    if (existing.rows[0].count !== 0) throw Error('O banco descartável de restauração precisa estar vazio.')
    restoreBackup(path, destination)
    if (!equal(summary, await inventory(restored)) || signature !== await digestAccounts(restored))
      throw Error('O backup restaurado diverge do inventário atual. Nenhuma conta foi removida.')
    await source.query('BEGIN ISOLATION LEVEL SERIALIZABLE')
    await source.query("SET LOCAL lock_timeout = '3s'")
    await source.query('LOCK TABLE ' + relations.join(', ') + ' IN SHARE ROW EXCLUSIVE MODE')
    if (!equal(summary, await inventory(source)) || signature !== await digestAccounts(source))
      throw Error('O inventário mudou durante a verificação. Gere outro backup antes de continuar.')
    const sessions = await source.query('DELETE FROM public."Session"')
    const users = await source.query('DELETE FROM public."User"')
    const after = await inventory(source)
    if (Object.values(after.tables).some(Boolean)) throw Error('Há registros associados remanescentes. A transação foi revertida.')
    await source.query('COMMIT')
    console.log(JSON.stringify({ database: target.database, verifiedRestore: true, removedSessions: sessions.rowCount,
      removedAccounts: users.rowCount, removedRelatedRows: summary.tables, remaining: after.tables }, null, 2))
  } finally {
    if (restored) await restored.end()
    await source.end()
  }
}
main().catch((error) => {
  console.error(error.code ? 'A rotina falhou (código ' + error.code + '). Nenhuma transação incompleta foi confirmada.' : error.message)
  process.exitCode = 1
})
