'use client'

import { useEffect, useRef, useState } from 'react'

export default function AmbientMusic() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    // Create a soft ambient tone using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

    // Create oscillators for a soft, warm pad
    const osc1 = audioContext.createOscillator()
    const osc2 = audioContext.createOscillator()
    const osc3 = audioContext.createOscillator()

    // Create gain nodes for volume control
    const gainOsc1 = audioContext.createGain()
    const gainOsc2 = audioContext.createGain()
    const gainOsc3 = audioContext.createGain()
    const masterGain = audioContext.createGain()

    // Create filter for warm tone
    const filter = audioContext.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 400
    filter.Q.value = 0.5

    // Set frequencies for warm, romantic chord (A minor)
    osc1.frequency.value = 110 // A2
    osc2.frequency.value = 146.83 // D3
    osc3.frequency.value = 220 // A3

    // Set waveforms
    osc1.type = 'sine'
    osc2.type = 'sine'
    osc3.type = 'sine'

    // Set volumes
    gainOsc1.gain.value = 0.15
    gainOsc2.gain.value = 0.1
    gainOsc3.gain.value = 0.12
    masterGain.gain.value = 0

    // Connect nodes
    osc1.connect(gainOsc1)
    osc2.connect(gainOsc2)
    osc3.connect(gainOsc3)

    gainOsc1.connect(filter)
    gainOsc2.connect(filter)
    gainOsc3.connect(filter)

    filter.connect(masterGain)
    masterGain.connect(audioContext.destination)

    // Start oscillators
    osc1.start()
    osc2.start()
    osc3.start()

    // Fade in music over 2 seconds
    const fadeInDuration = 2
    const startTime = audioContext.currentTime
    const endTime = startTime + fadeInDuration

    // Schedule fade in
    const fadeInSteps = 100
    for (let i = 0; i <= fadeInSteps; i++) {
      const time = startTime + (i / fadeInSteps) * fadeInDuration
      const volume = (i / fadeInSteps) * 0.08
      masterGain.gain.setValueAtTime(volume, time)
    }

    // Add subtle frequency modulation for movement
    const lfo = audioContext.createOscillator()
    const lfoGain = audioContext.createGain()

    lfo.frequency.value = 0.3
    lfoGain.gain.value = 5

    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)

    lfo.start()

    setIsPlaying(true)

    return () => {
      // Fade out when component unmounts
      const fadeOutDuration = 1
      const fadeOutStartTime = audioContext.currentTime
      const fadeOutEndTime = fadeOutStartTime + fadeOutDuration

      const fadeOutSteps = 50
      for (let i = 0; i <= fadeOutSteps; i++) {
        const time = fadeOutStartTime + (i / fadeOutSteps) * fadeOutDuration
        const volume = (1 - i / fadeOutSteps) * 0.08
        masterGain.gain.setValueAtTime(volume, time)
      }

      setTimeout(() => {
        osc1.stop()
        osc2.stop()
        osc3.stop()
        lfo.stop()
        audioContext.close()
      }, fadeOutDuration * 1000)
    }
  }, [])

  return (
    <div className="fixed bottom-6 right-6 z-10">
      <button
        onClick={() => {
          setIsPlaying(!isPlaying)
        }}
        className="w-10 h-10 rounded-full bg-white bg-opacity-10 hover:bg-opacity-20 flex items-center justify-center text-white text-xs transition-all duration-300 backdrop-blur-sm border border-white border-opacity-20"
        title={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
      >
        {isPlaying ? '🔊' : '🔇'}
      </button>
    </div>
  )
}
