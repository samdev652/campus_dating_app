'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import * as Types from '@/types'

const modes: { id: Types.InteractionMode; name: string; description: string; gradient: string; icon: string }[] = [
  {
    id: 'campus_vibes',
    name: 'Campus Vibes',
    description: 'Meet people around campus',
    gradient: 'from-cyan-500/20 to-brand-violet',
    icon: '🎓',
  },
  {
    id: 'relationship',
    name: 'Relationship',
    description: 'Looking for something real',
    gradient: 'from-rose-500/20 to-brand-violet',
    icon: '💕',
  },
  {
    id: 'friendship',
    name: 'Friendship',
    description: 'Just here for friends',
    gradient: 'from-brand-gold/20 to-brand-violet',
    icon: '👥',
  },
]

export default function InteractionModePage() {
  const router = useRouter()
  const [selectedMode, setSelectedMode] = useState<Types.InteractionMode | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reload tokens on mount
  useEffect(() => {
    console.log('📍 Interaction mode page mounted - reloading tokens')
    apiClient.reloadTokens()
  }, [])

  const handleContinue = async () => {
    if (selectedMode) {
      setIsLoading(true)
      setError(null)
      try {
        // Save interaction mode using the proper method
        await apiClient.changeInteractionMode(selectedMode)
        
        // Navigate to interests
        router.replace('/onboarding/interests')
      } catch (err: any) {
        console.error('Failed to save interaction mode:', err)
        setError('Failed to save your preference. Please try again.')
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col px-5 py-8">
      {/* Progress */}
      <div className="mb-12 mt-8">
        <div className="h-1 bg-brand-dark-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-violet to-brand-gold transition-all duration-500"
            style={{ width: '65%' }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-10 py-8">
        <div className="space-y-3 text-center max-w-sm">
          <h1 className="text-4xl font-syne font-bold text-white">What's your vibe?</h1>
          <p className="text-white/60 font-dm-sans">
            This helps us match you with people on the same wavelength
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm max-w-sm">
            {error}
          </div>
        )}

        {/* Mode Cards */}
        <div className="w-full max-w-sm space-y-4">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              disabled={isLoading}
              className={`relative group w-full rounded-lg overflow-hidden transition-all motion-safe:transition-smooth ${
                selectedMode === mode.id ? 'scale-105' : ''
              }`}
              style={{
                background:
                  selectedMode === mode.id
                    ? `linear-gradient(135deg, ${mode.gradient})`
                    : 'rgba(255, 255, 255, 0.05)',
                opacity: isLoading ? 0.5 : 1,
              }}
            >
              {/* Border */}
              {selectedMode === mode.id && (
                <div className="absolute inset-0 rounded-lg border-2 border-white pointer-events-none" />
              )}

              {/* Content */}
              <div className="p-6 space-y-3 text-center relative z-10">
                <span className="text-4xl">{mode.icon}</span>
                <h3 className="text-xl font-syne font-bold text-white">{mode.name}</h3>
                <p className="text-sm text-white/70">{mode.description}</p>
              </div>

              {/* Particle burst on selection */}
              {selectedMode === mode.id && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-1 h-1 bg-brand-violet rounded-full animate-bounce"
                      style={{
                        left: '50%',
                        top: '50%',
                        animation: `particleBurst 0.6s ease-out forwards`,
                        '--tx': `${(Math.random() - 0.5) * 100}px`,
                        '--ty': `${(Math.random() - 0.5) * 100}px`,
                      } as any}
                    />
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={!selectedMode || isLoading}
          className="btn btn-primary w-full max-w-sm transition-all motion-safe:transition-smooth mt-4"
        >
          {isLoading ? 'Saving...' : 'Continue'}
        </button>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-white/40">
        <p>Step 5 of 7</p>
      </div>
    </div>
  )
}
