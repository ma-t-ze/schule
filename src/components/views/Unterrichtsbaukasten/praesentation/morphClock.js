// Gemeinsamer Takt für die Animation: t läuft weich von 0 (vorher) nach 1 (verschoben) und zurück.
import { onBeforeUnmount, ref } from 'vue'

export function useMorphClock(initialSeconds = 2) {
  const t = ref(0), playing = ref(true), seconds = ref(initialSeconds)
  let frame = 0, start = performance.now(), offset = 0
  const cycle = () => ((performance.now() - start) / 1000 / seconds.value + offset) % 1
  function tick() {
    if (playing.value) t.value = (1 - Math.cos(cycle() * 2 * Math.PI)) / 2
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  function toggle() {
    if (playing.value) offset = cycle()
    else start = performance.now()
    playing.value = !playing.value
  }
  function setSeconds(value) {
    offset = cycle(); start = performance.now()
    seconds.value = Number(value)
  }
  onBeforeUnmount(() => cancelAnimationFrame(frame))
  return { t, playing, seconds, toggle, setSeconds }
}
