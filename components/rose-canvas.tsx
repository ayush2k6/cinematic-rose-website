'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface RoseCanvasProps {
  onBloomComplete: () => void
}

export default function RoseCanvas({ onBloomComplete }: RoseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const centerX = canvas.width / 2
    const centerY = canvas.height / 1.4

    // Animation state
    let animationTime = 0
    const totalDuration = 10000 // 10 seconds for bloom
    const stemGrowthEnd = 3000 // Stem grows for 3 seconds
    const bloomEnd = 8000 // Bloom completes by 8 seconds
    let isComplete = false

    // Gradient helper
    const createGradient = (x: number, y: number, r1: number, r2: number) => {
      const gradient = ctx.createRadialGradient(x, y, r1, x, y, r2)
      return gradient
    }

    // Draw a single petal with realistic gradient
    const drawPetal = (
      x: number,
      y: number,
      angle: number,
      length: number,
      width: number,
      opacity: number,
      colorVariation: number = 0
    ) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)

      // Petal gradient: deep red to lighter red with shadow
      const gradient = ctx.createLinearGradient(0, 0, 0, length)
      const baseRed = 200 - colorVariation * 20
      const darkRed = Math.max(80, baseRed - 60)
      const lightRed = Math.min(255, baseRed + 40)

      gradient.addColorStop(0, `rgba(${darkRed}, 20, 30, ${opacity})`)
      gradient.addColorStop(0.5, `rgba(${baseRed}, 40, 50, ${opacity})`)
      gradient.addColorStop(1, `rgba(${lightRed}, 80, 90, ${opacity})`)

      ctx.fillStyle = gradient
      ctx.globalAlpha = opacity

      // Petal shape - elliptical curve
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(-width / 2, length / 2, -width / 1.5, length)
      ctx.quadraticCurveTo(0, length - 10, width / 1.5, length)
      ctx.quadraticCurveTo(width / 2, length / 2, 0, 0)
      ctx.closePath()
      ctx.fill()

      // Petal highlight
      const highlightGradient = ctx.createLinearGradient(0, 0, 0, length)
      highlightGradient.addColorStop(0, `rgba(255, 150, 150, ${opacity * 0.3})`)
      highlightGradient.addColorStop(0.5, `rgba(255, 100, 100, ${opacity * 0.1})`)
      highlightGradient.addColorStop(1, `rgba(255, 80, 80, 0)`)

      ctx.fillStyle = highlightGradient
      ctx.beginPath()
      ctx.moveTo(-2, 0)
      ctx.quadraticCurveTo(-width / 4, length / 3, -width / 3, length / 2)
      ctx.quadraticCurveTo(-2, length - 20, 0, length)
      ctx.lineTo(0, 0)
      ctx.closePath()
      ctx.fill()

      ctx.restore()
    }

    // Draw stem with gradient
    const drawStem = (height: number, opacity: number) => {
      const gradient = ctx.createLinearGradient(centerX, centerY, centerX + 5, centerY - height)
      gradient.addColorStop(0, `rgba(40, 30, 25, ${opacity})`)
      gradient.addColorStop(0.5, `rgba(60, 45, 35, ${opacity})`)
      gradient.addColorStop(1, `rgba(80, 60, 50, ${opacity})`)

      ctx.strokeStyle = gradient
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.globalAlpha = opacity

      ctx.beginPath()
      ctx.moveTo(centerX, centerY)

      // Subtle curve to stem
      const controlX = centerX + Math.sin(animationTime / 5000) * 10
      ctx.quadraticCurveTo(controlX, centerY - height / 2, centerX, centerY - height)
      ctx.stroke()
    }

    // Draw seed
    const drawSeed = (opacity: number) => {
      const gradient = createGradient(centerX, centerY, 0, 8)
      gradient.addColorStop(0, `rgba(100, 60, 50, ${opacity})`)
      gradient.addColorStop(1, `rgba(40, 20, 15, ${opacity})`)

      ctx.fillStyle = gradient
      ctx.globalAlpha = opacity

      ctx.beginPath()
      ctx.arc(centerX, centerY, 8, 0, Math.PI * 2)
      ctx.fill()

      // Seed shine
      const shineGradient = createGradient(centerX - 2, centerY - 2, 0, 5)
      shineGradient.addColorStop(0, `rgba(200, 100, 80, ${opacity * 0.4})`)
      shineGradient.addColorStop(1, `rgba(150, 70, 60, 0)`)

      ctx.fillStyle = shineGradient
      ctx.beginPath()
      ctx.arc(centerX - 2, centerY - 2, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Draw rose center/bud
    const drawRoseCenter = (size: number, opacity: number) => {
      const gradient = createGradient(centerX, centerY - 300, 0, size)
      gradient.addColorStop(0, `rgba(220, 60, 80, ${opacity})`)
      gradient.addColorStop(0.6, `rgba(180, 30, 50, ${opacity})`)
      gradient.addColorStop(1, `rgba(100, 20, 30, ${opacity})`)

      ctx.fillStyle = gradient
      ctx.globalAlpha = opacity

      ctx.beginPath()
      ctx.arc(centerX, centerY - 300, size, 0, Math.PI * 2)
      ctx.fill()

      // Inner shadow for depth
      const shadowGradient = createGradient(centerX + 2, centerY - 298, 0, size * 0.6)
      shadowGradient.addColorStop(0, `rgba(0, 0, 0, ${opacity * 0.2})`)
      shadowGradient.addColorStop(1, `rgba(0, 0, 0, 0)`)

      ctx.fillStyle = shadowGradient
      ctx.beginPath()
      ctx.arc(centerX, centerY - 300, size, 0, Math.PI * 2)
      ctx.fill()
    }

    // Main animation loop
    const animate = (timestamp: number) => {
      if (!isAnimating) setIsAnimating(true)

      animationTime = timestamp % totalDuration

      // Clear canvas
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Fade in effect at start
      const fadeInOpacity = Math.min(animationTime / 500, 1)

      if (animationTime < stemGrowthEnd) {
        // Phase 1: Seed and stem growth
        const progress = animationTime / stemGrowthEnd
        const stemHeight = 300 * progress

        drawSeed(fadeInOpacity)
        drawStem(stemHeight, fadeInOpacity)
      } else if (animationTime < bloomEnd) {
        // Phase 2: Petal bloom
        const bloomProgress = (animationTime - stemGrowthEnd) / (bloomEnd - stemGrowthEnd)

        drawStem(300, 1)
        drawRoseCenter(20 + bloomProgress * 25, 1)

        // Draw petals in layers
        const petalCount = 5 + Math.floor(bloomProgress * 40)

        for (let layer = 0; layer < 3; layer++) {
          const layerProgress = Math.max(0, bloomProgress - layer * 0.15)
          if (layerProgress < 0.05) continue

          const layerPetalCount = Math.floor(petalCount * layerProgress)

          for (let i = 0; i < layerPetalCount; i++) {
            const angle = (i / Math.max(1, petalCount)) * Math.PI * 2 + (animationTime / 100) * 0.1
            const distance = 40 + layer * 35
            const petalX = centerX + Math.cos(angle) * distance
            const petalY = centerY - 300 + Math.sin(angle) * distance

            const petalLength = 60 + layer * 20 + layerProgress * 30
            const petalWidth = 30 + layerProgress * 15
            const petalOpacity = Math.min(1, layerProgress * 2)
            const colorVar = Math.sin(angle * 3) * 0.5 + 0.5

            drawPetal(petalX, petalY, angle + Math.PI / 2, petalLength, petalWidth, petalOpacity, colorVar)
          }
        }
      } else {
        // Phase 3: Full bloom with gentle sway and pulse
        const swayTime = animationTime - bloomEnd
        const sway = Math.sin(swayTime / 1000) * 3
        const pulse = Math.sin(swayTime / 800) * 0.05 + 0.95

        ctx.save()
        ctx.translate(sway, 0)

        drawStem(300, 1)
        drawRoseCenter(45 * pulse, 1)

        const petalCount = 45
        for (let layer = 0; layer < 3; layer++) {
          const layerPetalCount = Math.floor(petalCount * (0.3 + layer * 0.35))

          for (let i = 0; i < layerPetalCount; i++) {
            const angle = (i / petalCount) * Math.PI * 2 + (swayTime / 50) * 0.05
            const distance = 40 + layer * 35
            const petalX = Math.cos(angle) * distance
            const petalY = Math.sin(angle) * distance

            const petalLength = 60 + layer * 20 + 30
            const petalWidth = 30 + 15
            const colorVar = Math.sin(angle * 3) * 0.5 + 0.5

            drawPetal(petalX, petalY, angle + Math.PI / 2, petalLength, petalWidth, pulse * 0.9, colorVar)
          }
        }

        ctx.restore()

        if (!isComplete) {
          isComplete = true
          onBloomComplete()
        }
      }

      ctx.globalAlpha = 1

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      window.removeEventListener('resize', handleResize)
    }
  }, [onBloomComplete])

  return (
    <motion.canvas
      ref={canvasRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 w-full h-full"
    />
  )
}
