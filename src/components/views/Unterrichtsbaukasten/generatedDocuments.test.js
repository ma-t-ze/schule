import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseVerlaufsplan, restoreGeneratedDocuments } from './generatedDocuments.js'
const plan = { titel: 'Farbe', name: '', klasse: '3TGG', fach: '', datum: '', stunde: '', ausbilder: '', mentor: '', lernziele: 'Helligkeit beschreiben', phasen: [{ phase: 'Einstieg', schueler: 'Vergleichen', lehrkraft: 'Zeigt Farben', methode: 'Gespräch', medien: 'Farben' }] }
test('validates and restores a generated plan without losing editable content', () => {
  assert.deepEqual(parseVerlaufsplan('```json\n' + JSON.stringify(plan) + '\n```'), plan)
  const saved = [{ id: 'one', type: 'verlaufsplan', source: '# Entwurf', data: plan }]
  assert.deepEqual(restoreGeneratedDocuments(saved), saved)
  assert.throws(() => parseVerlaufsplan(JSON.stringify({ ...plan, phasen: [] })))
  assert.throws(() => parseVerlaufsplan(JSON.stringify({ ...plan, phasen: [{ ...plan.phasen[0], medien: null }] })))
})
