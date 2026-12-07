import { asset } from './asset'
/**
 * Ambient sound, OFF by default.
 * - Waves are synthesised with WebAudio (filtered noise + slow swell), so no file is needed.
 * - Market chatter plays /audio/market-chatter.mp3 if you drop such a file in public/audio/.
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let chatter: HTMLAudioElement | null = null

function build() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  const len = ctx.sampleRate * 4
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < len; i++) {
    // brown-ish noise: soft, low rumble like distant surf
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = last * 3.5
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.loop = true

  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 700

  const swell = ctx.createGain()
  swell.gain.value = 0.55
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.11 // one wave roughly every 9 s
  const lfoDepth = ctx.createGain()
  lfoDepth.gain.value = 0.4
  lfo.connect(lfoDepth).connect(swell.gain)

  src.connect(lp).connect(swell).connect(master)
  src.start()
  lfo.start()

  chatter = new Audio(asset('/audio/market-chatter.mp3'))
  chatter.loop = true
  chatter.volume = 0.25
}

export async function setAmbient(on: boolean) {
  if (on && !ctx) build()
  if (!ctx || !master) return
  if (on) await ctx.resume()
  master.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.6)
  if (chatter) {
    if (on) chatter.play().catch(() => { /* no chatter file – waves only */ })
    else chatter.pause()
  }
}
