'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Heart, X, MessageSquare, Flame, Settings } from 'lucide-react'
import { apiClient } from '@/lib/api'
import * as Types from '@/types'

interface SwipeCard {
  id: string
  displayAlias: string
  faculty: string
  yearRange: string
  tagline?: string
  avatarConfig: any
}

export default function DashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Types.UserProfile | null>(null)
  const [profilesForSwiping, setProfilesForSwiping] = useState<SwipeCard[]>([])
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [superLikesRemaining, setSuperLikesRemaining] = useState(0)
  const [matches, setMatches] = useState<Types.Match[]>([])
  const [showMatches, setShowMatches] = useState(false)

  // Load initial data
  useEffect(() => {
    // Reload tokens first
    console.log('📍 Dashboard page mounted - reloading tokens')
    apiClient.reloadTokens()

    const fetchDashboardData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Check authentication
        const hasToken = localStorage.getItem('access_token')
        if (!hasToken) {
          setError('You need to log in first')
          setTimeout(() => router.replace('/auth/login'), 1000)
          return
        }

        // Fetch profile
        const profileData = await apiClient.getMyProfile()
        setProfile(profileData)
        console.log('✅ Profile loaded')

        // Fetch discovery batch
        const batch = await apiClient.getDiscoveryBatch()
        setProfilesForSwiping(batch.profiles || [])
        console.log('✅ Discovery batch loaded:', batch.profiles?.length || 0)

        // TODO: Fetch super likes remaining when endpoint is implemented
        // For now, set to 0 as placeholder
        setSuperLikesRemaining(0)

        // Fetch matches
        const matchesData = await apiClient.getMatches()
        // Ensure matchesData is an array
        if (Array.isArray(matchesData)) {
          setMatches(matchesData)
          console.log('✅ Matches loaded:', matchesData.length)
        } else {
          console.warn('⚠️ Matches data is not an array:', matchesData)
          setMatches([])
        }
      } catch (err: any) {
        console.error('❌ Dashboard error:', err)

        if (err.response?.status === 401) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          setError('Session expired. Please log in again.')
          setTimeout(() => router.replace('/auth/login'), 2000)
          return
        }

        if (err.response?.status === 404) {
          setError('Profile not found. Please complete onboarding.')
          setTimeout(() => router.replace('/onboarding/alias'), 2000)
          return
        }

        setError(err.response?.data?.detail || 'Failed to load dashboard')
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [router])

  // Handle swipe action
  const handleSwipe = useCallback(async (action: 'like' | 'pass' | 'super_like') => {
    if (currentCardIndex >= profilesForSwiping.length) return

    const card = profilesForSwiping[currentCardIndex]
    
    try {
      const result = await apiClient.swipeProfile(card.id, action)
      setCurrentCardIndex(prev => prev + 1)

      if (result.match) {
        // Show match celebration
        alert(`It's a match with ${result.match.matched_with.display_alias}!`)
        // Fetch updated matches
        const updatedMatches = await apiClient.getMatches()
        if (Array.isArray(updatedMatches)) {
          setMatches(updatedMatches)
        } else {
          console.warn('⚠️ Updated matches data is not an array:', updatedMatches)
          setMatches([])
        }
      }
    } catch (err) {
      console.error('Swipe failed:', err)
      setError('Failed to process swipe')
    }
  }, [currentCardIndex, profilesForSwiping])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-rose/30 border-t-brand-rose rounded-full animate-spin mx-auto" />
          <p className="text-white/60">Loading your matches...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center px-5">
        <div className="text-center space-y-4">
          <p className="text-brand-rose text-lg">{error}</p>
          <p className="text-white/40">Redirecting...</p>
        </div>
      </div>
    )
  }

  if (showMatches) {
    return (
      <div className="min-h-screen bg-brand-dark pb-24">
        {/* Header */}
        <header className="bg-brand-dark-secondary border-b border-gray-800 sticky top-0 z-10 py-4 px-5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-syne font-bold text-white">Your Matches</h1>
            <button
              onClick={() => setShowMatches(false)}
              className="text-white/60 hover:text-white transition"
            >
              ✕
            </button>
          </div>
        </header>

        {/* Matches List */}
        {matches.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Heart className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/60">No matches yet. Keep swiping!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-5">
            {matches.map((match) => (
              <Link
                key={match.id}
                href={`/messages/${match.id}`}
                className="block p-4 bg-brand-dark-secondary rounded-lg hover:bg-brand-dark-tertiary transition border border-gray-800"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-violet to-brand-rose flex items-center justify-center">
                      <span className="text-white font-bold">
                        {match.matched_with.display_alias.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {match.matched_with.display_alias}
                      </p>
                      <p className="text-xs text-white/40">
                        Matched {new Date(match.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <MessageSquare className="w-5 h-5 text-white/40" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  const currentCard = profilesForSwiping[currentCardIndex]
  const hasMoreCards = currentCardIndex < profilesForSwiping.length

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col pb-24">
      {/* Header */}
      <header className="bg-brand-dark-secondary border-b border-gray-800 sticky top-0 z-10 py-4 px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-brand-rose fill-current" />
            <h1 className="text-xl font-syne font-bold text-white">Discover</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowMatches(true)}
              className="relative p-2 text-white/60 hover:text-white transition"
            >
              <Heart className="w-6 h-6" />
              {matches.length > 0 && (
                <span className="absolute top-0 right-0 bg-brand-rose text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {matches.length}
                </span>
              )}
            </button>
            <Link
              href="/profile"
              className="p-2 text-white/60 hover:text-white transition"
              title="Your Profile"
            >
              <Settings className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-8">
        {hasMoreCards && currentCard ? (
          <div className="w-full max-w-sm space-y-6">
            {/* Card */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark-secondary to-brand-dark-tertiary border border-gray-800 shadow-2xl animate-fadeIn">
              {/* Avatar Background */}
              <div className="aspect-[3/4] bg-gradient-to-br from-brand-violet/20 to-brand-rose/20 flex items-center justify-center relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-violet to-brand-rose flex items-center justify-center shadow-lg">
                  <span className="text-5xl">
                    {currentCard.displayAlias.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Info Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                <h2 className="text-2xl font-syne font-bold text-white">
                  {currentCard.displayAlias}
                </h2>
                <p className="text-white/90 text-sm mt-1">
                  {currentCard.faculty} • {currentCard.yearRange}
                </p>
                {currentCard.tagline && (
                  <p className="text-white/70 text-sm mt-3 italic">"{currentCard.tagline}"</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-4">
              {/* Pass */}
              <button
                onClick={() => handleSwipe('pass')}
                className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-all hover:scale-110"
                title="Pass"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Super Like */}
              <button
                onClick={() => handleSwipe('super_like')}
                disabled={superLikesRemaining === 0}
                className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-brand-gold hover:bg-brand-gold/20 transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                title={`Super Like (${superLikesRemaining} remaining)`}
              >
                <Flame className="w-6 h-6" />
              </button>

              {/* Like */}
              <button
                onClick={() => handleSwipe('like')}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-brand-rose to-brand-violet flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all hover:scale-110"
                title="Like"
              >
                <Heart className="w-7 h-7 fill-current" />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 text-center py-4 border-t border-gray-800">
              <div>
                <p className="text-2xl font-bold text-white">
                  {currentCardIndex + 1}
                </p>
                <p className="text-xs text-white/40">Viewed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-brand-rose">
                  {matches.length}
                </p>
                <p className="text-xs text-white/40">Matches</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-brand-gold">
                  {superLikesRemaining}
                </p>
                <p className="text-xs text-white/40">Super Likes</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-brand-dark-secondary flex items-center justify-center mx-auto">
              <Flame className="w-12 h-12 text-white/20" />
            </div>
            <div>
              <h2 className="text-2xl font-syne font-bold text-white mb-2">
                Out of profiles!
              </h2>
              <p className="text-white/60">
                Check back later for more matches
              </p>
            </div>
            <button
              onClick={() => {
                setCurrentCardIndex(0)
              }}
              className="px-6 py-3 bg-brand-rose rounded-lg text-white font-semibold hover:bg-brand-rose/90 transition"
            >
              Go Again
            </button>
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <footer className="fixed bottom-0 left-0 right-0 bg-brand-dark-secondary border-t border-gray-800 flex items-center justify-around py-4 px-5">
        <Link
          href="/dashboard"
          className="flex flex-col items-center gap-1 text-brand-rose"
          title="Discover"
        >
          <Flame className="w-6 h-6" />
          <span className="text-xs">Discover</span>
        </Link>
        <Link
          href="/matches"
          className="flex flex-col items-center gap-1 text-white/40 hover:text-white transition"
          title="Matches"
        >
          <Heart className="w-6 h-6" />
          <span className="text-xs">Matches</span>
        </Link>
        <Link
          href="/messages"
          className="flex flex-col items-center gap-1 text-white/40 hover:text-white transition"
          title="Messages"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="text-xs">Messages</span>
        </Link>
        <Link
          href="/profile"
          className="flex flex-col items-center gap-1 text-white/40 hover:text-white transition"
          title="Profile"
        >
          <Settings className="w-6 h-6" />
          <span className="text-xs">Profile</span>
        </Link>
      </footer>
    </div>
  )
}
