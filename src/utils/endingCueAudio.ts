interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext
}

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
      navigator.vibrate(20)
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
      master.gain.setValueAtTime(0.0001, now)
      master.gain.linearRampToValueAtTime(0.07, now + 0.06)
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)
      master.connect(ctx.destination)

      // Fundamental warm tone (E5 ~ 659.25 Hz) + soft fifth overtone
      const fundamental = ctx.createOscillator()
      fundamental.type = 'sine'
      fundamental.frequency.setValueAtTime(528, now)

      const harmonic = ctx.createOscillator()
      harmonic.type = 'sine'
      harmonic.frequency.setValueAtTime(792, now)

      const harmonicGain = ctx.createGain()
      harmonicGain.gain.setValueAtTime(0.28, now)

      fundamental.connect(master)
      harmonic.connect(harmonicGain)
      harmonicGain.connect(master)

      fundamental.start(now)
      harmonic.start(now)
      fundamental.stop(now + 1.4)
      harmonic.stop(now + 1.4)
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
