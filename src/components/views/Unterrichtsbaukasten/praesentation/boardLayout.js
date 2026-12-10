// Wählt Spalten und Reihen so, dass alle Buchstaben einer Seite in die Fläche passen und möglichst groß werden.
// aspect = Breite / Höhe eines Buchstabens.
export function bestGrid(count, width, height, aspect = 1, gap = 0) {
  if (count <= 0 || width <= 0 || height <= 0) return { columns: 1, rows: 1 }
  let best = { columns: 1, rows: count, size: 0 }
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns)
    const cellWidth = (width - gap * (columns - 1)) / columns, cellHeight = (height - gap * (rows - 1)) / rows
    const size = Math.min(cellWidth / aspect, cellHeight)
    if (size > best.size) best = { columns, rows, size }
  }
  return { columns: best.columns, rows: best.rows }
}
