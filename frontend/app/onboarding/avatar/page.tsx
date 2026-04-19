'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { Palette } from 'lucide-react'

const skinTones = ['light', 'light_medium', 'medium', 'medium_dark', 'dark']
const hairStyles = ['short', 'medium', 'long', 'curly', 'wavy', 'straight', 'afro', 'braids']
const eyeShapes = ['round', 'almond', 'hooded', 'upturned', 'downturned']
const accessories = ['none', 'glasses', 'hat', 'earrings', 'jewelry']

export default function AvatarSetupPage() {
  const router = useRouter()
  const [skinTone, setSkinTone] = useState('medium')
  const [hairStyle, setHairStyle] = useState('medium')
  const [eyeShape, setEyeShape] = useState('round')
  const [hasAccessories, setHasAccessories] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reload tokens on mount
  useEffect(() => {
    console.log('📍 Avatar setup page mounted - reloading tokens')
    apiClient.reloadTokens()
  }, [])

  const handleContinue = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Update avatar configuration
      const avatarConfig = {
        skin_tone: skinTone,
        hair_style: hairStyle,
        facial_features: {
          face_shape: 'oval',
          eyes: eyeShape,
          nose: 'straight',
          mouth: 'smile',
        },
        accessories: hasAccessories ? ['earrings'] : [],
      }

      // Call API to update avatar
      await apiClient.updateProfileAvatar(avatarConfig)

      // Navigate to complete
      router.replace('/onboarding/complete')
    } catch (err: any) {
      console.error('Failed to update avatar:', err)
      setError('Failed to save avatar. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl space-y-8">
      {/* Header */}
      <div className="space-y-3 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Palette className="w-6 h-6 text-brand-rose" />
        </div>
        <h1 className="text-4xl font-syne font-bold text-white">Customize Your Avatar</h1>
        <p className="text-white/60">
          Create a unique avatar to represent yourself on campus
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Avatar Preview */}
      <div className="flex justify-center">
        <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-brand-violet to-brand-rose flex items-center justify-center shadow-lg">
          <div className="text-6xl">👤</div>
        </div>
      </div>

      {/* Customization Options */}
      <div className="space-y-6">
        {/* Skin Tone */}
        <div>
          <label className="text-sm font-semibold text-white mb-3 block uppercase tracking-widest">
            Skin Tone
          </label>
          <div className="grid grid-cols-5 gap-3">
            {skinTones.map((tone) => (
              <button
                key={tone}
                onClick={() => setSkinTone(tone)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  skinTone === tone
                    ? 'border-brand-rose bg-brand-rose/20'
                    : 'border-white/20 bg-white/5 hover:border-white/40'
                }`}
                title={tone.replace('_', ' ')}
              >
                <div
                  className="w-full h-8 rounded"
                  style={{
                    backgroundColor: {
                      light: '#f5d5b8',
                      light_medium: '#d9a574',
                      medium: '#b88968',
                      medium_dark: '#8b6f47',
                      dark: '#5a4a3a',
                    }[tone] || '#8b6f47',
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Hair Style */}
        <div>
          <label className="text-sm font-semibold text-white mb-3 block uppercase tracking-widest">
            Hair Style
          </label>
          <div className="grid grid-cols-4 gap-3">
            {hairStyles.map((style) => (
              <button
                key={style}
                onClick={() => setHairStyle(style)}
                className={`p-3 rounded-lg border-2 transition-all text-sm ${
                  hairStyle === style
                    ? 'border-brand-gold bg-brand-gold/20'
                    : 'border-white/20 bg-white/5 hover:border-white/40'
                }`}
              >
                {style.charAt(0).toUpperCase() + style.slice(1).replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Eye Shape */}
        <div>
          <label className="text-sm font-semibold text-white mb-3 block uppercase tracking-widest">
            Eye Shape
          </label>
          <div className="grid grid-cols-5 gap-3">
            {eyeShapes.map((shape) => (
              <button
                key={shape}
                onClick={() => setEyeShape(shape)}
                className={`p-3 rounded-lg border-2 transition-all text-sm ${
                  eyeShape === shape
                    ? 'border-brand-violet bg-brand-violet/20'
                    : 'border-white/20 bg-white/5 hover:border-white/40'
                }`}
              >
                {shape.charAt(0).toUpperCase() + shape.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Accessories */}
        <div>
          <label className="text-sm font-semibold text-white mb-3 block uppercase tracking-widest">
            Add Accessories
          </label>
          <button
            onClick={() => setHasAccessories(!hasAccessories)}
            className={`w-full p-4 rounded-lg border-2 transition-all ${
              hasAccessories
                ? 'border-brand-rose bg-brand-rose/20'
                : 'border-white/20 bg-white/5 hover:border-white/40'
            }`}
          >
            <span className="text-lg">{hasAccessories ? '✓ Accessories' : 'No Accessories'}</span>
          </button>
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleContinue}
        disabled={isLoading}
        className="w-full py-3 px-6 bg-gradient-to-r from-brand-violet to-brand-rose rounded-lg font-semibold text-white hover:shadow-lg transition-all disabled:opacity-50"
      >
        {isLoading ? 'Saving Avatar...' : 'Continue to Dashboard'}
      </button>

      {/* Footer */}
      <div className="text-center text-sm text-white/40">
        <p>Step 2 of 3</p>
      </div>
    </div>
  )
}
