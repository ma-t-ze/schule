import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { validEntry, MAX_ENTRIES } from '../src/components/views/Unterrichtsbaukasten/letterBoard.js'

// Lokaler Ersatz für server/letter-board.php: Präsentationsboard zum Testen, nur über localhost erreichbar.
export function applyBoardAction(entries, input, now = new Date().toISOString(), id = randomUUID()) {
  if (input?.action === 'add') {
    if (!validEntry(input.entry)) return { status: 422, body: { error: 'Die Animation ist ungültig.' } }
    if (entries.length >= MAX_ENTRIES) return { status: 429, body: { error: 'Das Board ist voll.' } }
    return { status: 200, entries: [...entries, { id, createdAt: now, ...input.entry }], body: { ok: true, id } }
  }
  if (input?.action === 'delete' && typeof input.id === 'string') return { status: 200, entries: entries.filter(entry => entry.id !== input.id), body: { ok: true } }
  if (input?.action === 'clear') return { status: 200, entries: [], body: { ok: true } }
  return { status: 422, body: { error: 'Unbekannte Aktion.' } }
}

export default function localLetterBoardPlugin(root) {
  const dir = path.join(root, 'local-praesentationsboard')
  const dataFile = path.join(dir, 'board.json')
  const load = async () => { try { const data = JSON.parse(await readFile(dataFile, 'utf8')); return Array.isArray(data) ? data : [] } catch { return [] } }
  let queue = Promise.resolve()
  return { name: 'local-letter-board', configureServer(server) {
    server.middlewares.use('/__local-letter-board', async (req, res) => {
      const host = (req.headers.host || '').toLowerCase(), origin = req.headers.origin
      const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
      if (!local || (origin && origin !== `http://${host}` && origin !== `https://${host}`)) { res.statusCode = 403; res.end(); return }
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      try {
        if (req.method === 'GET') { res.end(JSON.stringify({ entries: await load(), teacher: true })); return }
        if (req.method !== 'POST' || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) { res.statusCode = 403; res.end('{}'); return }
        let body = ''
        for await (const chunk of req) { body += chunk; if (body.length > 400000) throw new Error('Zu viele Daten.') }
        const input = JSON.parse(body)
        const result = await (queue = queue.catch(() => {}).then(async () => {
          const outcome = applyBoardAction(await load(), input)
          if (outcome.entries) {
            await mkdir(dir, { recursive: true })
            const temporary = `${dataFile}.${randomUUID()}.tmp`
            await writeFile(temporary, JSON.stringify(outcome.entries), 'utf8'); await rename(temporary, dataFile)
          }
          return outcome
        }))
        res.statusCode = result.status
        res.end(JSON.stringify(result.body))
      } catch { res.statusCode = 500; res.end(JSON.stringify({ error: 'Das Board konnte nicht gespeichert werden.' })) }
    })
  } }
}
