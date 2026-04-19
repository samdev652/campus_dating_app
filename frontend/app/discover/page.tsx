'use client'

import Link from 'next/link'
import { Heart, X, Zap, MessageCircle, User } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Container } from '@/components'
import { apiClient } from '@/lib/api'

interface Profile {
  id: string
  display_alias: string
  tagline: string
  faculty: string
  year_range: string
  interests: string[]
  avatar_config: Record<string, any>
  current_mood?: string
}

export default function DiscoverPage() {
  const router = useRouter()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<'left' | 'right' | 'up' | null>(null)
  const [showMatch, setShowMatch] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const startX = useRef(0)
  const startY = useRef(0)
  const isDragging = useRef(false)

  // Fetch discovery batch
  useEffect(() => {
    // Reload tokens first
    console.log('📍 Discover page mounted - reloading tokens')
    apiClient.reloadTokens()

    const fetchProfiles = async () => {
      try {
        // Check if user has authentication token
        if (typeof window === 'undefined') {
          return
        }

        const hasToken = localStorage.getItem('access_token')
        if (!hasToken) {
          router.replace('/auth/login')
          return
        }

        setIsLoading(true)
        setError(null)
        const response = await apiClient.get('/discover/batch')
        
        if (response && response.profiles) {
          setProfiles(response.profiles)
          setCurrentIndex(0)
        } else {
          setProfiles([])
        }
      } catch (err: any) {
        // If 401, redirect to login
        if (err.response?.status === 401) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          router.replace('/auth/login')
          return
        }
        console.error('Failed to fetch profiles:', err)
        if (err.response?.status === 400) {
          setError('Please complete your profile first')
        } else {
          setError('Failed to load profiles. Please try again.')
        }
        setProfiles([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfiles()
  }, [router])

  const currentProfile = profiles[currentIndex]

  const recordSwipe = async (action: 'like' | 'pass' | 'super_like') => {
    if (!currentProfile) return

    try {
      const response = await apiClient.post('/discover/swipe', {
        swiped_user_id: currentProfile.id,
        action: action,
      })

      if (response.data.match_created) {
        setShowMatch(true)
        setMatchedProfile(currentProfile)
        setTimeout(() => setShowMatch(false), 3000)
      }
    } catch (err) {
      console.error('Failed to record swipe:', err)
    }
  }

  const handleSwipe = async (dir: 'left' | 'right' | 'up') => {
    setDirection(dir)

    // Determine action and record it
    if (dir === 'left') {
      await recordSwipe('pass')
    } else if (dir === 'right') {
      await recordSwipe('like')
    } else if (dir === 'up') {
      await recordSwipe('super_like')
    }

    setTimeout(() => {
      setDirection(null)
      if (currentIndex < profiles.length - 1) {
        setCurrentIndex(currentIndex + 1)
      } else {
        // End of batch - show "all caught up" message
        setProfiles([])
      }
    }, 300)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    startX.current = e.clientX
    startY.current = e.clientY
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging.current) return
    isDragging.current = false

    const deltaX = e.clientX - startX.current
    const deltaY = e.clientY - startY.current
    const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2)

    if (distance < 50) return

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) handleSwipe('right')
      else handleSwipe('left')
    } else {
      if (deltaY < 0) handleSwipe('up')
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <Container>
        <div className="min-h-screen bg-[#0D0A14] flex items-center justify-center safe-bottom">
          <div className="text-center">
            <div className="mb-6 inline-block">
              <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-brand-violet animate-spin" />
            </div>
            <p className="text-white/60">Loading amazing profiles...</p>
          </div>
        </div>
      </Container>
    )
  }

  // Error state
  if (error) {
    return (
      <Container>
        <div className="min-h-screen bg-[#0D0A14] flex items-center justify-center safe-bottom">
          <div className="text-center max-w-sm">
            <div className="mb-6 text-6xl">⚠️</div>
            <h3 className="text-2xl font-bold text-white mb-2">Oops!</h3>
            <p className="text-white/60 mb-6">{error}</p>
            <Link href="/profile" className="btn btn-primary">
              Complete your profile
            </Link>
          </div>
        </div>
      </Container>
    )
  }

  // Empty state (no profiles)
  if (!currentProfile) {
    return (
      <Container>
        <div className="min-h-screen bg-[#0D0A14] flex items-center justify-center safe-bottom">
          <div className="empty-state text-center">
            <div className="mb-6 text-6xl">💫</div>
            <h3 className="empty-state-title text-2xl font-bold text-white mb-2">All caught up!</h3>
            <p className="empty-state-message text-white/60 mb-6">
              You've explored everyone. Come back soon for new matches!
            </p>
            <Link href="/dashboard" className="btn btn-primary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </Container>
    )
  }

  // Get faculty and year range labels
  const facultyMap: Record<string, string> = {
    law: 'Law',
    business: 'Business',
    education: 'Education',
    science_tech: 'Science & Tech',
    music_arts: 'Music & Arts',
    humanities: 'Humanities',
    engineering: 'Engineering',
  }

  const yearMap: Record<string, string> = {
    '1_2': '1st or 2nd Year',
    '2_3': '2nd or 3rd Year',
    '3_4': '3rd or 4th Year',
    '4_5': '4th or 5th Year',
  }

  const facultyLabel = facultyMap[currentProfile.faculty] || currentProfile.faculty
  const yearLabel = yearMap[currentProfile.year_range] || currentProfile.year_range

  return (
    <Container>
      <div className="min-h-screen bg-[#0D0A14] flex flex-col safe-bottom">
        {/* Header */}
        <header className="safe-top px-5 py-4 flex items-center justify-between border-b border-white/5">
          <h1 className="text-2xl font-syne font-bold text-white">Discover</h1>
          <Link href="/profile" className="touch-target hover:opacity-80 transition-opacity">
            <User className="w-6 h-6 text-white/60" />
          </Link>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-5 py-6">
          {/* Card Container */}
          <div className="relative w-full max-w-sm aspect-square">
            {/* Stack of cards */}
            {profiles.slice(currentIndex, currentIndex + 3).map((profile, idx) => (
              <div
                key={profile.id}
                className={`swipe-card ${direction ? 'dragging' : ''}`}
                style={{
                  transform: idx === 0
                    ? direction === 'left'
                      ? 'translateX(-500px) rotate(-20deg) scale(0.9)'
                      : direction === 'right'
                        ? 'translateX(500px) rotate(20deg) scale(0.9)'
                        : direction === 'up'
                          ? 'translateY(-500px) scale(0.9)'
                          : 'scale(1) translateY(0)'
                    : `scale(${0.95 - idx * 0.05}) translateY(${idx * 8}px)`,
                  opacity: idx > 2 ? 0 : 1 - idx * 0.1,
                  pointerEvents: idx === 0 ? 'auto' : 'none',
                  zIndex: 10 - idx,
                }}
                onMouseDown={idx === 0 ? handleMouseDown : undefined}
                onMouseUp={idx === 0 ? handleMouseUp : undefined}
                onTouchStart={idx === 0 ? (e) => {
                  startX.current = e.touches[0].clientX
                  startY.current = e.touches[0].clientY
                } : undefined}
                onTouchEnd={idx === 0 ? (e) => {
                  const deltaX = e.changedTouches[0].clientX - startX.current
                  const deltaY = e.changedTouches[0].clientY - startY.current
                  const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2)

                  if (distance > 50) {
                    if (Math.abs(deltaX) > Math.abs(deltaY)) {
                      if (deltaX > 0) handleSwipe('right')
                      else handleSwipe('left')
                    } else {
                      if (deltaY < 0) handleSwipe('up')
                    }
                  }
                } : undefined}
                ref={idx === 0 ? cardRef : null}
              >
                {/* Overlay indicators */}
                {idx === 0 && (
                  <>
                    <div className="swipe-overlay like" style={{ opacity: direction === 'right' ? 0.6 : 0 }}>
                      <div className="swipe-overlay-stamp">LIKE</div>
                    </div>
                    <div className="swipe-overlay pass" style={{ opacity: direction === 'left' ? 0.6 : 0 }}>
                      <div className="swipe-overlay-stamp">PASS</div>
                    </div>
                    <div className="swipe-overlay super" style={{ opacity: direction === 'up' ? 0.6 : 0 }}>
                      <div className="swipe-overlay-stamp">SUPER</div>
                    </div>
                  </>
                )}

                {/* Card Content */}
                <div className="swipe-card-info">
                  {/* Avatar */}
                  <div className="swipe-card-avatar mb-6">
                    <div className="avatar avatar-xxl bg-gradient-to-br from-brand-violet to-brand-violet/50 flex items-center justify-center">
                      <span className="text-white font-syne font-bold text-4xl">
                        {profile.display_alias.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Name and Alias */}
                  <h2 className="swipe-card-alias text-3xl font-bold text-white mb-2">
                    {profile.display_alias}
                  </h2>

                  {/* Tagline */}
                  {profile.tagline && (
                    <p className="swipe-card-tagline text-white/70 mb-4 text-sm">
                      "{profile.tagline}"
                    </p>
                  )}

                  {/* Faculty and Year Badges */}
                  <div className="swipe-card-badges mb-4 flex gap-2">
                    <span className="badge bg-white/10 text-white text-xs px-3 py-1 rounded">
                      {facultyLabel}
                    </span>
                    <span className="badge bg-white/10 text-white text-xs px-3 py-1 rounded">
                      {yearLabel}
                    </span>
                  </div>

                  {/* Mood and Fun Fact */}
                  <div className="mb-4 space-y-2">
                    {profile.current_mood && (
                      <p className="text-xs text-white/50">
                        Mood: <span className="text-white/70">{profile.current_mood}</span>
                      </p>
                    )}
                    {profile.fun_fact && (
                      <p className="text-xs text-white/70 italic">
                        💡 {profile.fun_fact}
                      </p>
                    )}
                  </div>

                  {/* Interests */}
                  {profile.interests && profile.interests.length > 0 && (
                    <div className="swipe-card-interests flex flex-wrap gap-2">
                      {profile.interests.slice(0, 5).map((int, idx) => (
                        <span
                          key={idx}
                          className="tag bg-brand-purple/30 text-white text-xs px-3 py-1 rounded-full"
                        >
                          {int}
                        </span>
                      ))}
                      {profile.interests.length > 5 && (
                        <span className="tag bg-white/10 text-white text-xs px-3 py-1 rounded-full">
                          +{profile.interests.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Match Notification */}
          {showMatch && matchedProfile && (
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none animate-pop-in">
              <div className="text-center">
                <div className="text-6xl font-syne font-bold text-white mb-4">It's a Match! 💜</div>
                <p className="text-lg text-white/70">
                  You and {matchedProfile.display_alias} like each other!
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Action Buttons */}
        <div className="px-5 pb-6 flex gap-4 justify-center items-center">
          <button
            onClick={() => handleSwipe('left')}
            className="btn btn-icon btn-icon-lg bg-[#1E1830] hover:bg-[#2A2240] border border-white/10 touch-target transition-all hover:shadow-lg"
            title="Pass"
          >
            <X className="w-6 h-6 text-white/60" />
          </button>

          <button
            onClick={() => handleSwipe('up')}
            className="btn btn-icon btn-icon-lg bg-gradient-to-r from-[#FFB830] to-[#FFA500] hover:shadow-lg hover:shadow-[#FFB830]/50 touch-target transition-all"
            title="Super Like"
          >
            <Zap className="w-6 h-6 text-white" />
          </button>

          <button
            onClick={() => handleSwipe('right')}
            className="btn btn-icon btn-icon-lg bg-gradient-to-r from-[#FF4D6D] to-[#FF3050] hover:shadow-lg hover:shadow-[#FF4D6D]/50 animate-violet-pulse touch-target transition-all"
            title="Like"
          >
            <Heart className="w-6 h-6 text-white fill-white" />
          </button>
        </div>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-[#0D0A14] border-t border-white/5 safe-bottom">
          <div className="flex items-center justify-around max-w-md mx-auto">
            <Link href="/dashboard" className="nav-item">
              <div className="nav-icon">
                <div className="w-5 h-5 rounded-full border-2 border-white/30" />
              </div>
              <div className="nav-label">Dashboard</div>
            </Link>

            <Link href="/discover" className="nav-item active">
              <div className="nav-icon">
                <Heart className="w-5 h-5 text-[#7B2FFF]" />
              </div>
              <div className="nav-label">Discover</div>
            </Link>

            <Link href="/matches" className="nav-item">
              <div className="nav-icon">
                <Heart className="w-5 h-5" />
              </div>
              <div className="nav-label">Matches</div>
            </Link>

            <Link href="/messages" className="nav-item">
              <div className="nav-icon">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="nav-label">Messages</div>
            </Link>

            <Link href="/profile" className="nav-item">
              <div className="nav-icon">
                <User className="w-5 h-5" />
              </div>
              <div className="nav-label">Profile</div>
            </Link>
          </div>
        </nav>
      </div>
    </Container>
  )
}

