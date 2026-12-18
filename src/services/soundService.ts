// Procedural Web Audio API tactile sound effects (zero external assets, works offline).

const SOUND_PREF_KEY = 'imaginarium.soundEnabled'

class SoundService {
  private ctx: AudioContext | null = null
  private enabled: boolean

  constructor() {
    try {
      const saved = localStorage.getItem(SOUND_PREF_KEY)
      this.enabled = saved === null ? true : saved === 'true'
    } catch {
      this.enabled = true
    }
  }

  isEnabled(): boolean {
    return this.enabled
  }

  setEnabled(next: boolean): void {
    this.enabled = next
    try {
      localStorage.setItem(SOUND_PREF_KEY, String(next))
    } catch {
      // ignore storage errors
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  /** Soft paper card flip / deal swish */
  playCardFlip(): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Filtered white noise swoosh
    const bufferSize = Math.floor(ctx.sampleRate * 0.09)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI)
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1400, now)
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.08)
    filter.Q.value = 1.4

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.16, now + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)
  }

  /** Wooden die tumble tap */
  playDiceTap(pitch = 1): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(280 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(110 * pitch, now + 0.045)

    gain.gain.setValueAtTime(0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.055)
  }

  /** Warm landing chime when die picks a category */
  playDiceLand(isEnd = false): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const freqs = isEnd ? [392, 330, 261.6] : [440, 554.37, 659.25]

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, now + idx * 0.06)
      gain.gain.setValueAtTime(0.001, now + idx * 0.06)
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.06 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.06)
      osc.stop(now + idx * 0.06 + 0.28)
    })
  }

  /** Magical sparkle arpeggio for Creative Spark / Medal unlock */
  playSparkle(): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      const t = now + idx * 0.055
      osc.frequency.setValueAtTime(f, t)
      gain.gain.setValueAtTime(0.001, t)
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.38)
    })
  }

  /** Celebratory chord when opening the final Story Plaque */
  playFanfare(): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [392, 493.88, 587.33, 783.99, 987.77]
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      const t = now + idx * 0.075
      osc.frequency.setValueAtTime(f, t)
      gain.gain.setValueAtTime(0.001, t)
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.6)
    })
  }

  /** Soft tick for Acting 30-second countdown */
  playTick(urgent = false): void {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(urgent ? 880 : 620, now)
    gain.gain.setValueAtTime(urgent ? 0.1 : 0.05, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.045)
  }
}

export const soundService = new SoundService()
