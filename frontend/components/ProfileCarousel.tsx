'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ProfileCarouselProps {
  images: string[]
  name: string
}

export function ProfileCarousel({ images, name }: ProfileCarouselProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const handleNext = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const handlePrev = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const totalImages = images.length > 0 ? images.length : 1

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-primary-500 to-pink-500 overflow-hidden">
      {/* Image Container */}
      <div className="w-full h-full relative flex items-center justify-center">
        {images.length > 0 ? (
          <div className="w-full h-full flex items-center justify-center text-white text-6xl font-bold">
            {images[currentImageIndex]}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white">
            <div className="text-center">
              <div className="text-6xl mb-2">📸</div>
              <p className="text-sm">Profile Image</p>
            </div>
          </div>
        )}
      </div>

      {/* Image Counter with Progress Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 space-y-2">
        {/* Progress dots */}
        <div className="flex gap-1">
          {Array.from({ length: totalImages }).map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 h-1 rounded-full transition-all ${
                idx === currentImageIndex ? 'bg-white' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
        
        {/* Image count */}
        <div className="text-white text-xs font-semibold">
          {currentImageIndex + 1} / {totalImages}
        </div>
      </div>

      {/* Navigation Arrows - Only show if multiple images */}
      {images.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-black/30 hover:bg-black/50 text-white transition-all active:scale-95"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-black/30 hover:bg-black/50 text-white transition-all active:scale-95"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Blurred overlay effect at bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
    </div>
  )
}
