interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext
}

const HAPTIC_PULSE_MS = 20
const FUNDAMENTAL_HZ = 528
const OVERTONE_HZ = 792 // 3:2 fifth above 528 Hz
const OVERTONE_GAIN = 0.28
const PEAK_GAIN = 0.07
const MIN_GAIN = 0.0001
const ATTACK_SEC = 0.06
const RELEASE_SEC = 1.35
const STOP_SEC = 1.4

let sharedAudioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null
  }
  const AudioCtx =
    window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
  if (!AudioCtx) {
    return null
  }
  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    try {
      sharedAudioContext = new AudioCtx()
    } catch {
      return null
    }
  }
  return sharedAudioContext
}

/**
 * Unlocks or resumes the browser AudioContext inside a user gesture so a soft
 * chime can play later when a Break Card enters Dissolve.
 */
export function primeEndingCueAudio(): void {
  const ctx = getAudioContext()
  if (!ctx) {
    return
  }
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {
      // Ignore autoplay policy rejections cleanly.
    })
  }
}

/**
 * Plays a single whisper-soft, warm synthesized chime (no external audio
 * files, works 100% offline) and an optional 20ms soft mobile haptic tap.
 */
export function playEndingCue(options: { includeHaptic?: boolean } = {}): void {
  if (
    options.includeHaptic !== false &&
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  ) {
    try {
      navigator.vibrate(HAPTIC_PULSE_MS)
    } catch {
      // Ignore vibration failures on unsupported devices.
    }
  }

  const ctx = getAudioContext()
  if (!ctx) {
    return
  }

  const triggerChime = () => {
    try {
      const now = ctx.currentTime
      const master = ctx.createGain()
      master.gain.setValueAtTime(MIN_GAIN, now)
      master.gain.linearRampToValueAtTime(PEAK_GAIN, now + ATTACK_SEC)
      master.gain.exponentialRampToValueAtTime(MIN_GAIN, now + RELEASE_SEC)
      master.connect(ctx.destination)

      const fundamental = ctx.createOscillator()
      fundamental.type = 'sine'
      fundamental.frequency.setValueAtTime(FUNDAMENTAL_HZ, now)

      const harmonic = ctx.createOscillator()
      harmonic.type = 'sine'
      harmonic.frequency.setValueAtTime(OVERTONE_HZ, now)

      const harmonicGain = ctx.createGain()
      harmonicGain.gain.setValueAtTime(OVERTONE_GAIN, now)

      fundamental.connect(master)
      harmonic.connect(harmonicGain)
      harmonicGain.connect(master)

      fundamental.start(now)
      harmonic.start(now)
      fundamental.stop(now + STOP_SEC)
      harmonic.stop(now + STOP_SEC)
    } catch {
      // Ignore Web Audio scheduling errors cleanly.
    }
  }

  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(triggerChime)
      .catch(() => {
        // Ignore if autoplay prevents playback.
      })
  } else {
    triggerChime()
  }
}
