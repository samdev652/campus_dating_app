'use client'

import { useRef, useState, useEffect } from 'react'
import { Heart, X } from 'lucide-react'

interface SwipeCardProps {
  children: React.ReactNode
  onSwipeLeft: () => void
  onSwipeRight: () => void
  isActive: boolean
}

export function SwipeCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  isActive,
}: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [rotation, setRotation] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [direction, setDirection] = useState<'left' | 'right' | null>(null)

  const SWIPE_THRESHOLD = 100
  const MAX_ROTATION = 20

  // Mouse drag support for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isActive || isAnimating) return
    const startX = e.clientX
    const startY = e.clientY

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!cardRef.current) return
      const deltaX = moveEvent.clientX - startX
      const deltaY = moveEvent.clientY - startY
      const rotation = (deltaX / window.innerWidth) * MAX_ROTATION
      setPosition({ x: deltaX, y: deltaY })
      setRotation(rotation)
    }

    const handleMouseUp = (upEvent: MouseEvent) => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)

      const deltaX = upEvent.clientX - startX
      handleSwipeEnd(deltaX)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  // Touch support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isActive || isAnimating) return
    const startX = e.touches[0].clientX
    const startY = e.touches[0].clientY

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (!cardRef.current) return
      const deltaX = moveEvent.touches[0].clientX - startX
      const deltaY = moveEvent.touches[0].clientY - startY
      const rotation = (deltaX / window.innerWidth) * MAX_ROTATION
      setPosition({ x: deltaX, y: deltaY })
      setRotation(rotation)
    }

    const handleTouchEnd = (upEvent: TouchEvent) => {
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)

      const deltaX = upEvent.changedTouches[0].clientX - startX
      handleSwipeEnd(deltaX)
    }

    document.addEventListener('touchmove', handleTouchMove)
    document.addEventListener('touchend', handleTouchEnd)
  }

  const handleSwipeEnd = (deltaX: number) => {
    if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
      setIsAnimating(true)
      if (deltaX > 0) {
        setDirection('right')
        setPosition({ x: window.innerWidth, y: 0 })
        setRotation(MAX_ROTATION)
        setTimeout(() => {
          onSwipeRight()
          resetCard()
        }, 350)
      } else {
        setDirection('left')
        setPosition({ x: -window.innerWidth, y: 0 })
        setRotation(-MAX_ROTATION)
        setTimeout(() => {
          onSwipeLeft()
          resetCard()
        }, 350)
      }
    } else {
      // Snap back
      setPosition({ x: 0, y: 0 })
      setRotation(0)
    }
  }

  const resetCard = () => {
    setPosition({ x: 0, y: 0 })
    setRotation(0)
    setIsAnimating(false)
    setDirection(null)
  }

  const handleButtonClick = (action: 'like' | 'skip') => {
    if (!isActive || isAnimating) return
    setIsAnimating(true)

    if (action === 'like') {
      setDirection('right')
      setPosition({ x: window.innerWidth, y: 0 })
      setRotation(MAX_ROTATION)
      setTimeout(() => {
        onSwipeRight()
        resetCard()
      }, 300)
    } else {
      setDirection('left')
      setPosition({ x: -window.innerWidth, y: 0 })
      setRotation(-MAX_ROTATION)
      setTimeout(() => {
        onSwipeLeft()
        resetCard()
      }, 300)
    }
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Card Stack Effect */}
      <div
        ref={cardRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="absolute w-full cursor-grab active:cursor-grabbing transition-transform"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
          transitionDuration: isAnimating ? '300ms' : '0ms',
          zIndex: 30,
        }}
      >
        {children}
      </div>

      {/* Swipe Indicators */}
      {position.x > 50 && (
        <div className="absolute top-10 right-10 z-20 pointer-events-none">
          <div className="flex items-center gap-2 text-green-500 font-bold text-lg animate-pulse">
            <Heart className="w-6 h-6 fill-current" />
            LIKE
          </div>
        </div>
      )}

      {position.x < -50 && (
        <div className="absolute top-10 left-10 z-20 pointer-events-none">
          <div className="flex items-center gap-2 text-red-500 font-bold text-lg animate-pulse">
            <X className="w-6 h-6" />
            NOPE
          </div>
        </div>
      )}

      {/* Action Buttons Overlay */}
      {isActive && !isAnimating && (
        <div className="absolute bottom-0 left-0 right-0 p-6 flex gap-3 justify-center z-20 pointer-events-auto">
          <button
            onClick={() => handleButtonClick('skip')}
            className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all hover:scale-110 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <X className="w-6 h-6" />
          </button>
          <button
            onClick={() => handleButtonClick('like')}
            className="p-3 rounded-full bg-gradient-to-r from-primary-500 to-pink-500 shadow-lg hover:shadow-xl transition-all hover:scale-110 text-white"
          >
            <Heart className="w-6 h-6 fill-current" />
          </button>
        </div>
      )}
    </div>
  )
}
