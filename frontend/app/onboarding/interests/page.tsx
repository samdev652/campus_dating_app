'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const interestCategories = {
  'Sports & Fitness': ['Football', 'Basketball', 'Volleyball', 'Tennis', 'Gym', 'Running', 'Cricket'],
  'Arts & Culture': ['Photography', 'Music', 'Painting', 'Dance', 'Theater', 'Film', 'Poetry'],
  'Tech & Innovation': ['Coding', 'Robotics', 'Gaming', 'Web Design', 'AI/ML', 'Startups', 'Hacking'],
  'Social & Community': ['Volunteering', 'Leadership', 'Mentoring', 'Community Service', 'Events', 'Organizing'],
  'Lifestyle': ['Cooking', 'Travel', 'Reading', 'Hiking', 'Coffee', 'Nightlife', 'Self-Care'],
  'Entertainment': ['Movies', 'Gaming', 'Comedy', 'Anime', 'Podcasts', 'Streaming', 'Memes'],
}

export default function InterestsPage() {
  const router = useRouter()
  const [selected, setSelected] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const minRequired = 3

  const toggleInterest = (interest: string) => {
    setSelected((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    )
  }

  const handleContinue = async () => {
    if (selected.length >= minRequired) {
      setIsLoading(true)
      setError(null)
      try {
        // Note: We're saving interests as strings locally.
        // In a real implementation, you'd fetch interest IDs from the backend
        // and call apiClient.addProfileInterest(interestId) for each.
        // For now, we just store them and navigate.
        
        // Save interests array to localStorage temporarily so we can sync later
        localStorage.setItem('pendingInterests', JSON.stringify(selected))
        
        // Navigate to profile complete celebration page
        router.replace('/onboarding/complete')
      } catch (err: any) {
        console.error('Failed to save interests:', err)
        setError('Failed to save your interests. Please try again.')
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col px-5 py-8 pb-24">
      {/* Progress */}
      <div className="mb-12 mt-8">
        <div className="h-1 bg-brand-dark-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-violet to-brand-gold transition-all duration-500"
            style={{ width: '85%' }}
          />
        </div>
      </div>

      {/* Header */}
      <div className="space-y-3 text-center mb-8">
        <h1 className="text-4xl font-syne font-bold text-white">What are you into?</h1>
        <p className="text-white/60 font-dm-sans">
          Select at least {minRequired} interests to get better matches
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Interests Grid */}
      <div className="flex-1 space-y-6">
        {Object.entries(interestCategories).map(([category, interests]) => (
          <div key={category}>
            <h3 className="text-xs uppercase tracking-widest text-brand-violet font-semibold mb-3">
              {category}
            </h3>
            <div className="flex flex-wrap gap-2">
              {interests.map((interest, idx) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`chip ${selected.includes(interest) ? 'selected' : ''}`}
                  disabled={isLoading}
                  style={{
                    animation: `slideUp 0.3s ease-out ${idx * 0.02}s both`,
                    opacity: isLoading ? 0.5 : 1,
                  }}
                >
                  <span>{interest}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Selection Counter */}
      <div className="mt-8 pt-8 border-t border-white/10 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-white/60">Selected Interests</span>
          <span
            className={`text-sm font-semibold transition-colors ${
              selected.length >= minRequired ? 'text-brand-gold' : 'text-white/40'
            }`}
          >
            {selected.length} / {minRequired}
          </span>
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={selected.length < minRequired || isLoading}
          className="btn btn-primary w-full transition-all motion-safe:transition-smooth"
        >
          {isLoading ? 'Saving...' : selected.length >= minRequired ? "Let's Go" : `Select ${minRequired - selected.length} more`}
        </button>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-white/40 mt-6">
        <p>Step 6 of 7</p>
      </div>
    </div>
  )
}

