// Tiny synth for UI blips. AudioContext is created on first user gesture (autoplay policy).
let ctx: AudioContext | null = null
let enabled = true

export function unlockAudio() {
  if (ctx) return
  try {
    ctx = new AudioContext()
  } catch {
    // Audio unavailable: blips stay silent.
  }
}

export function setSoundEnabled(value: boolean) {
  enabled = value
}

export function blip(freq = 880, dur = 0.04, type: OscillatorType = 'square', vol = 0.03) {
  if (!enabled || !ctx) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur)
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}
