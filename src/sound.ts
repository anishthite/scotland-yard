let ctx: AudioContext | null = null
let muted = false
export const setMuted = (m: boolean) => { muted = m }
/** Browsers only allow sound after a tap, so call this from a click. */
export function unlockSound() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch { /* no audio here: play silently */ }
}
function note(freq: number, at: number, len: number, type: OscillatorType = 'triangle', vol = 0.12, to = freq) {
  if (!ctx || muted) return
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + len)
}
export const sounds = {
  cab: () => note(210, 0, 0.12),
  bus: () => { note(170, 0, 0.1); note(170, 0.12, 0.1) },
  tube: () => note(90, 0, 0.4, 'sawtooth', 0.06, 190),
  ferry: () => note(130, 0, 0.5, 'sine', 0.16, 120),
  smoke: () => note(900, 0, 0.4, 'sine', 0.06, 180),
  police: () => note(330, 0, 0.07, 'square', 0.03),
  alarm: () => { for (let i = 0; i < 6; i++) note(i % 2 ? 740 : 988, i * 0.13, 0.12, 'square', 0.05) },
  seen: () => { note(1200, 0, 0.06, 'square', 0.05); note(1200, 0.1, 0.06, 'square', 0.05) },
  win: () => [392, 523, 659, 784].forEach((f, i) => note(f, i * 0.12, 0.35)),
  lose: () => [392, 330, 262].forEach((f, i) => note(f, i * 0.2, 0.4)),
}
