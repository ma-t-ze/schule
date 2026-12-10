import { readFile, writeFile, rename, rm, mkdir, stat, copyFile } from 'node:fs/promises'
import os from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const run = promisify(execFile)
const text = (value, max = 300) => typeof value === 'string' && value.length <= max

// Lokaler Entwurf des L.i.A.-Themenverteilungs- und Stundenplans: nur über localhost erreichbar.
export function validDraft(d) {
  if (!d || typeof d !== 'object') return false
  const fields = ['kurs', 'pzr', 'name', 'vorname', 'schule', 'fach', 'berufsfeld', 'bemerkungen', 'bemerkungen2', 'klasse', 'einzelberuf', 'lehrbuch']
  if (!fields.every(key => text(d[key]))) return false
  if (!['voll', 'teil', 'block', ''].includes(d.unterrichtsform)) return false
  if (!Array.isArray(d.topics) || d.topics.length > 80 || !d.topics.every(t => t && ['datum', 'tag', 'dauer'].every(k => text(t[k], 40)) && text(t.thema, 500) && typeof t.pruefung === 'boolean')) return false
  if (!Array.isArray(d.timetable) || d.timetable.length !== 12) return false
  return d.timetable.every(r => r && text(r.beginn, 20) && Array.isArray(r.days) && r.days.length === 5 && r.days.every(c => c && ['klasse', 'fach', 'raum'].every(k => text(c[k], 40))))
}

function toFillValues(d) {
  // Bemerkungen is one field: the export merges both value cells of the template into one
  const bemerkungen = [d.bemerkungen, d.bemerkungen2].map(v => v.trim()).filter(Boolean).join(' ')
  const header = { 0: d.kurs, 19: d.kurs, 1: d.pzr, 20: d.pzr, 2: d.name, 21: d.name, 3: d.vorname, 22: d.vorname, 4: d.schule, 23: d.schule, 5: d.fach, 6: bemerkungen, 7: d.berufsfeld, 9: d.klasse, 10: d.einzelberuf, 14: d.lehrbuch }
  const checks = { voll: [11], teil: [12], block: [13] }[d.unterrichtsform] || []
  const timetable = {}
  d.timetable.forEach((row, i) => {
    const cells = { 1: row.beginn }
    row.days.forEach((c, day) => { cells[2 + day * 3] = c.klasse; cells[3 + day * 3] = c.fach; cells[4 + day * 3] = c.raum })
    timetable[String(i + 1)] = cells
  })
  const topics = d.topics.map(t => [`${t.pruefung ? '* ' : ''}${t.datum}`, t.tag, t.dauer, t.thema])
  return { header, checks, small: { 6: 20 }, mergeBemerkungen: true, timetable, topics }
}

export default function localDraftPlugin(root) {
  const dir = path.join(root, 'local-entwuerfe')
  const dataFile = path.join(dir, 'themenverteilungsplan.json')
  const template = path.join(dir, 'Themenverteilungsplan_Vorlage.docx')
  const output = path.join(dir, 'Themenverteilungsplan_Entwurf.docx')
  const script = path.join(root, 'dev', 'fillThemenverteilungsplan.py')
  async function buildDocx(data) {
    const values = path.join(dir, `.values.${randomUUID()}.json`)
    const temporary = `${output}.${randomUUID()}.tmp`
    await writeFile(values, JSON.stringify(toFillValues(data)), 'utf8')
    try { await run('python3', ['-I', script, template, values, temporary]); await rename(temporary, output) }
    finally { await rm(values, { force: true }) }
  }
  // PDF über Microsoft Word erzeugen, damit es exakt wie die Word-Datei aussieht.
  // Word ist sandboxed und darf ohne Rückfrage nur in seinem eigenen Container lesen/schreiben.
  const wordTmp = path.join(os.homedir(), 'Library', 'Containers', 'com.microsoft.Word', 'Data', 'tmp', 'themenverteilungsplan')
  const pdfOutput = path.join(dir, 'Themenverteilungsplan_Entwurf.pdf')
  const toPdf = `on run argv
  set inFile to POSIX file (item 1 of argv)
  tell application "Microsoft Word"
    set wasRunning to running
    open inFile
    set d to active document
    save as d file name (item 2 of argv) file format format PDF
    close d saving no
    if not wasRunning then quit saving no
  end tell
end run`
  let pdfJob = Promise.resolve()
  function buildPdf() {
    pdfJob = pdfJob.catch(() => {}).then(async () => {
      const [docx, pdf] = await Promise.all([stat(output), stat(pdfOutput).catch(() => null)])
      if (pdf && pdf.mtimeMs >= docx.mtimeMs) return
      await mkdir(wordTmp, { recursive: true })
      const inFile = path.join(wordTmp, 'entwurf.docx'), outFile = path.join(wordTmp, 'entwurf.pdf')
      await rm(outFile, { force: true })
      await copyFile(output, inFile)
      await run('osascript', ['-e', toPdf, inFile, outFile], { timeout: 120000 })
      await copyFile(outFile, `${pdfOutput}.tmp`); await rename(`${pdfOutput}.tmp`, pdfOutput)
    })
    return pdfJob
  }
  return { name: 'local-draft', configureServer(server) {
    server.middlewares.use('/__local-draft', async (req, res) => {
      const host = (req.headers.host || '').toLowerCase(), origin = req.headers.origin
      const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
      if (!local || (origin && origin !== `http://${host}` && origin !== `https://${host}`) || (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']))) { res.statusCode = 403; res.end(); return }
      res.setHeader('Cache-Control', 'no-store')
      try {
        if (req.method === 'GET' && req.url.startsWith('/docx')) {
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
          res.setHeader('Content-Disposition', "attachment; filename=\"Themenverteilungsplan.docx\"; filename*=UTF-8''Themenverteilungs-%20und%20Stundenplan%20L.i.A.%20hD%202026_ausgefuellt.docx")
          res.end(await readFile(output)); return
        }
        if (req.method === 'GET' && req.url.startsWith('/pdf')) {
          try { await buildPdf() } catch (error) {
            server.config.logger.error(`[local-draft] PDF-Export fehlgeschlagen: ${error.message}`)
            res.statusCode = 500; res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            res.end('PDF konnte nicht erzeugt werden. Ist Microsoft Word installiert und die Automatisierung erlaubt?'); return
          }
          res.setHeader('Content-Type', 'application/pdf')
          res.setHeader('Content-Disposition', "attachment; filename=\"Themenverteilungsplan.pdf\"; filename*=UTF-8''Themenverteilungs-%20und%20Stundenplan%20L.i.A.%20hD%202026_ausgefuellt.pdf")
          res.end(await readFile(pdfOutput)); return
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (req.method === 'GET') { res.end(await readFile(dataFile, 'utf8')); return }
        if (req.method !== 'POST' || !origin || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) { res.statusCode = 403; res.end('{}'); return }
        let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 200000) throw new Error('Zu viele Daten.') }
        const data = JSON.parse(body)
        if (!validDraft(data)) { res.statusCode = 422; res.end(JSON.stringify({ error: 'Ungültige Eingaben.' })); return }
        const temporary = `${dataFile}.${randomUUID()}.tmp`
        await writeFile(temporary, JSON.stringify(data, null, 1) + '\n', 'utf8'); await rename(temporary, dataFile)
        await buildDocx(data)
        res.end(JSON.stringify({ ok: true }))
      } catch { res.statusCode = 500; res.end(JSON.stringify({ error: 'Der Entwurf konnte nicht gespeichert werden.' })) }
    })
  } }
}
