<template>
  <main class="lesson-page"><div class="shell">
    <RouterLink to="/3tgg2/web-app-gestalten" class="back">← Web-App gestalten</RouterLink>
    <header><p class="eyebrow">3TGG2 · FIGMA · TEILTUTORIAL 4</p><h1 tabindex="-1">App in Figma gestalten Teil 1</h1></header>

    <figure class="splash-demo"><img src="/3tgg2/splash-screen-beispiel.webp" alt="Smartphone mit dem Startbildschirm der App CBS News: schwarzes Logo und Schriftzug auf hellem Hintergrund."><figcaption>Beispiel: Der Startbildschirm der App „CBS News“ zeigt nur Logo und App-Namen.</figcaption></figure>

    <section class="practice" aria-labelledby="task-title">
      <h2 id="task-title">Arbeitsauftrag</h2>
      <p>Ein <strong>Startbildschirm (Splash Screen)</strong> erscheint kurz beim Öffnen einer App. Er zeigt meist nur den App-Namen und ein Logo. Finde einen Namen für die folgende App, skizziere ihren Startbildschirm und setze ihn anschließend in Figma mit dem Stiftwerkzeug um.</p>
      <blockquote class="app-idea"><span>App-Idee</span>Einfaches Erstellen eines individuellen Essensplans für die Woche unter Berücksichtigung von Budget, Ernährungsvorlieben, Allergien, verfügbaren Küchengeräten und Standort.</blockquote>
    </section>

    <section aria-labelledby="task-1"><h2 id="task-1">01 Namen finden</h2><p>Finde einen Namen für die App und begründe deine Entscheidung.</p></section>

    <section aria-labelledby="task-2"><h2 id="task-2">02 Startbildschirm skizzieren</h2><p>Skizziere mehrere Ideen für den Startbildschirm und entscheide dich für eine Version.</p></section>

    <section aria-labelledby="task-3"><h2 id="task-3">03 Startbildschirm in Figma umsetzen</h2><ol class="letters">
      <li>Lege in Figma einen Frame <strong>iPad Pro im Querformat</strong> an.</li>
      <li>Setze deinen Entwurf mit dem <strong>Stiftwerkzeug (P)</strong> um.</li>
      <li>Ergänze den App-Namen mit dem <strong>Textwerkzeug (T)</strong>.</li>
    </ol>
    <p class="tip"><strong>Übung zum Stiftwerkzeug:</strong> Im Spiel <a href="https://bezier.method.ac/" target="_blank" rel="noopener noreferrer">The Bézier Game ↗</a> übst du, Formen mit Ankerpunkten und Kurven nachzuzeichnen.</p></section>

    <p class="check"><strong>Fertig, wenn:</strong> Dein Frame „Splash Screen“ im iPad-Querformat zeigt den App-Namen und ein selbst gezeichnetes Logo.</p>

    <nav class="pager" aria-label="Tutorialnavigation"><RouterLink to="/3tgg2/web-app-gestalten">← Zur Übersicht</RouterLink></nav>
  </div></main>
</template>

<style scoped>
@import '../Medientechnik/indesignTutorial.css';
@import '../Medientechnik/figmaTutorial.css';
header { padding-bottom: 0; }
header h1 { margin-bottom: 0; }
.practice { margin-top: 24px; }
.app-idea { margin: 16px 0 0; padding: 14px 18px; border-left: 4px solid #ee7d7a; background: #fff7f6; font-style: italic; }
.app-idea span { display: block; margin-bottom: 4px; font-style: normal; font-size: 0.8em; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #964c49; }
.letters { list-style: none; counter-reset: letter; padding-left: 0; }
.letters li { counter-increment: letter; position: relative; padding-left: 2em; margin-bottom: 10px; }
.letters li::before { content: counter(letter, lower-alpha) ")"; position: absolute; left: 0; font-weight: 700; }
.tip { margin-top: 16px; }
.check { margin-top: 24px; padding: 14px 18px; border-radius: 8px; }
.splash-demo { margin: 24px 0 0; }
.splash-demo img { display: block; width: 100%; max-width: 640px; margin: 0 auto; border-radius: 12px; }
.splash-demo figcaption { margin-top: 10px; text-align: center; font-size: 0.9em; color: #755451; }
</style>
