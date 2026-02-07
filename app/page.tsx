'use client'

import { motion } from 'framer-motion'
import FloatingParticles from '@/components/floating-particles'
import AmbientMusic from '@/components/ambient-music'
import ClientOnly from '@/components/client-only'

export default function Page() {

  return (
    <ClientOnly>
      <main className="relative w-full h-screen bg-black overflow-hidden flex items-center justify-center">
        {/* Floating particles background */}
        <FloatingParticles />

        {/* Vignette overlay */}
        <div className="absolute inset-0 vignette pointer-events-none" />

        {/* Rose emoji with bloom animation */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            duration: 2.5,
            ease: 'easeOut',
            type: 'spring',
            stiffness: 50,
            damping: 15,
          }}
          className="text-9xl drop-shadow-2xl"
          style={{
            filter: 'drop-shadow(0 0 40px rgba(220, 38, 38, 0.4))',
            textShadow: '0 0 30px rgba(220, 38, 38, 0.3)',
          }}
        >
          🌹
        </motion.div>



        {/* Ambient music component */}
        <AmbientMusic />
      </main>
    </ClientOnly>
  )
}
