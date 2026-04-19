'use client'

import Link from 'next/link'
import { Settings, ArrowLeft, Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { Container } from '@/components'
import * as Types from '@/types'

export default function MatchesPage() {
  const router = useRouter()
  const [matches, setMatches] = useState<Types.Match[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Reload tokens first
    console.log('📍 Matches page mounted - reloading tokens')
    apiClient.reloadTokens()

    const fetchMatches = async () => {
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

        // Fetch real matches
        const matchesData = await apiClient.getMatches()
        setMatches(matchesData)
      } catch (err: any) {
        console.error('Failed to load matches:', err)
        // If 401, redirect to login
        if (err.response?.status === 401) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          router.replace('/auth/login')
          return
        }
        setError('Failed to load matches')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMatches()
  }, [router])

  if (isLoading) {
    return (
      <Container>
        <div className="min-h-screen bg-brand-dark flex items-center justify-center pb-28">
          <div className="text-center">
            <div className="mb-4 inline-block">
              <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-brand-violet animate-spin" />
            </div>
            <p className="text-white/60">Loading your matches...</p>
          </div>
        </div>
      </Container>
    )
  }

  return (
    <Container>
      <div className="min-h-screen bg-brand-dark pb-28">
        {/* Header */}
        <header className="sticky top-0 z-10 px-5 py-4 flex items-center justify-between border-b border-white/5 bg-brand-dark">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="touch-target">
              <ArrowLeft className="w-6 h-6 text-white" />
            </Link>
            <h1 className="text-2xl font-syne font-bold text-white">Your Matches</h1>
          </div>
          <Link href="/profile" className="touch-target">
            <Settings className="w-6 h-6 text-white/60" />
          </Link>
        </header>

        {/* Error State */}
        {error && (
          <div className="px-5 py-4 m-4 bg-red-500/20 rounded-lg border border-red-500/50">
            <p className="text-red-200">{error}</p>
          </div>
        )}

        {/* Content */}
        <main className="flex-1">
          {matches && matches.length > 0 ? (
            <div className="divide-y divide-white/5">
              {matches.map((match) => {
                const otherUser = match.user1?.id === match.user1?.id ? match.user2 : match.user1
                return (
                  <Link
                    key={match.id}
                    href={`/messages/${match.id}`}
                    className="px-5 py-4 flex items-center gap-3 hover:bg-white/5 transition-colors active:bg-white/10"
                  >
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-violet to-brand-violet/50 flex items-center justify-center text-white font-bold">
                        {otherUser?.profile?.display_alias?.charAt(0).toUpperCase() || '?'}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-syne font-semibold text-white truncate">
                        {otherUser?.profile?.display_alias || 'User'}
                      </h3>
                      <p className="text-sm text-white/50 truncate">
                        {match.last_message_preview || 'Start a conversation'}
                      </p>
                    </div>

                    {/* Unread Badge */}
                    {match.unread_count > 0 && (
                      <span className="flex-shrink-0 w-6 h-6 bg-brand-rose rounded-full flex items-center justify-center text-xs font-bold text-white">
                        {match.unread_count}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="empty-state mt-12 px-5 text-center">
              <div className="text-6xl mb-4">💕</div>
              <h3 className="text-lg font-semibold text-white mb-2">No matches yet</h3>
              <p className="text-white/60 mb-6">Start swiping to find your perfect campus match!</p>
              <Link href="/discover" className="btn btn-primary btn-sm">
                Start Discovering
              </Link>
            </div>
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-brand-dark border-t border-white/5 safe-bottom">
          <div className="flex items-center justify-around max-w-md mx-auto">
            <Link href="/dashboard" className="nav-item">
              <div className="nav-icon">
                <div className="w-5 h-5 rounded-full border-2 border-white/20" />
              </div>
              <div className="nav-label text-xs">Dashboard</div>
            </Link>

            <Link href="/discover" className="nav-item">
              <div className="nav-icon">
                <Heart className="w-5 h-5" />
              </div>
              <div className="nav-label text-xs">Discover</div>
            </Link>

            <Link href="/matches" className="nav-item active">
              <div className="nav-icon">
                <Heart className="w-5 h-5 text-brand-rose" />
              </div>
              <div className="nav-label text-xs">Matches</div>
            </Link>

            <Link href="/profile" className="nav-item">
              <div className="nav-icon">
                <Heart className="w-5 h-5" />
              </div>
              <div className="nav-label text-xs">Profile</div>
            </Link>
          </div>
        </nav>
      </div>
    </Container>
  )
}
