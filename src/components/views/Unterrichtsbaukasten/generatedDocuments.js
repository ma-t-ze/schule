const fields = ['phase', 'schueler', 'lehrkraft', 'methode', 'medien']
export function parseVerlaufsplan(raw) {
  const data = JSON.parse(String(raw).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''))
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Array.isArray(data.phasen) || !data.phasen.length || data.phasen.length > 40) throw new Error('Der Verlaufsplan hat ein ungültiges Format.')
  const header = ['titel', 'name', 'klasse', 'fach', 'datum', 'stunde', 'ausbilder', 'mentor', 'lernziele']
  for (const key of header) if (typeof data[key] !== 'string' || data[key].length > 10000) throw new Error(`Ungültige Angabe: ${key}.`)
  for (const row of data.phasen) if (!row || fields.some(key => typeof row[key] !== 'string' || row[key].length > 10000)) throw new Error('Eine Phase des Verlaufsplans ist ungültig.')
  return Object.fromEntries([...header.map(key => [key, data[key]]), ['phasen', data.phasen.map(row => Object.fromEntries(fields.map(key => [key, row[key]]))) ]])
}
export function restoreGeneratedDocuments(items) {
  if (!Array.isArray(items)) return []
  return items.filter(item => item && typeof item.id === 'string' && item.type === 'verlaufsplan' && typeof item.source === 'string').flatMap(item => { try { return [{ id: item.id, type: item.type, source: item.source, data: parseVerlaufsplan(JSON.stringify(item.data)) }] } catch { return [] } })
}
