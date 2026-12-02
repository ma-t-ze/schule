import { readFile, writeFile, rename } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

export function validStyleKit(data) {
  const required = ['primary', 'accent', 'background', 'surface', 'text', 'border']
  if (!data || !Array.isArray(data.colors) || data.colors.length > 50 || !['4', '8', '16', '999'].includes(data.radius) || !['0', '4', '6', '8', '12'].includes(data.panelRadius) || !['small', 'normal', 'large'].includes(data.buttonSize)) return false
  const ids = new Set()
  for (const color of data.colors) {
    if (!color || typeof color.id !== 'string' || (!required.includes(color.id) && !/^custom-[a-zA-Z0-9-]{1,60}$/.test(color.id)) || ids.has(color.id) || typeof color.name !== 'string' || color.name.length > 60 || typeof color.purpose !== 'string' || color.purpose.length > 100 || !/^#[0-9a-f]{6}$/i.test(color.value)) return false
    ids.add(color.id)
  }
  return required.every(id => ids.has(id))
}
export default function localStyleKitPlugin(root) {
  const filename = path.join(root, 'src/styles/styleKitConfig.json')
  return { name: 'local-style-kit', configureServer(server) {
    server.middlewares.use('/__local-style-kit', async (req, res) => {
      const host = (req.headers.host || '').toLowerCase(), origin = req.headers.origin
      const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
      if (!local || (origin && origin !== `http://${host}` && origin !== `https://${host}`) || (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']))) { res.statusCode = 403; res.end(); return }
      res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store')
      try {
        if (req.method === 'GET') { res.end(await readFile(filename, 'utf8')); return }
        if (req.method !== 'POST') { res.statusCode = 405; res.end('{}'); return }
        if (!origin || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) { res.statusCode = 403; res.end('{}'); return }
        let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 30000) throw new Error('Zu viele Daten.') }
        const data = JSON.parse(body)
        if (!validStyleKit(data)) { res.statusCode = 422; res.end(JSON.stringify({ error: 'Ungültige Style-Kit-Werte.' })); return }
        if (data.migrate === true) {
          const current = JSON.parse(await readFile(filename, 'utf8'))
          if (!current.legacyMigrationPending) { res.statusCode = 409; res.end(JSON.stringify({ error: 'Das Projekt-Design wurde bereits festgelegt.' })); return }
        }
        const config = { colors: data.colors.map(({ id, name, value, purpose }) => ({ id, name, value, purpose })), radius: data.radius, panelRadius: data.panelRadius, buttonSize: data.buttonSize, legacyMigrationPending: false }
        const temporary = `${filename}.${randomUUID()}.tmp`
        await writeFile(temporary, JSON.stringify(config, null, 2) + '\n', 'utf8'); await rename(temporary, filename)
        res.end(JSON.stringify({ ok: true }))
      } catch { res.statusCode = 500; res.end(JSON.stringify({ error: 'Das Style-Kit konnte nicht in der Projektdatei gespeichert werden.' })) }
    })
  } }
}
