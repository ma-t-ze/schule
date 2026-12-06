import path from 'node:path'

// Lädt HTML-Seiten aus public/ (z. B. den Verlaufsplan im iframe des Unterrichtsbaukastens)
// automatisch neu, wenn die Datei geändert wird.
// Vite meldet solche Änderungen sonst mit dem Pfad „/public/…“, den die Seite unter „/…“ nicht als sich selbst erkennt.
// Voraussetzung: Die Seite lädt im Entwicklungsmodus den Vite-Client (import('/@vite/client')).
export default function publicHtmlReloadPlugin() {
  return {
    name: 'public-html-reload',
    apply: 'serve',
    configureServer(server) {
      const publicDir = path.resolve(server.config.publicDir)
      const reload = file => {
        const absolute = path.resolve(file)
        if (!absolute.startsWith(publicDir + path.sep) || !absolute.endsWith('.html')) return
        const urlPath = '/' + path.relative(publicDir, absolute).split(path.sep).join('/')
        server.ws.send({ type: 'full-reload', path: urlPath })
      }
      server.watcher.on('change', reload)
      server.watcher.on('add', reload)
    }
  }
}
