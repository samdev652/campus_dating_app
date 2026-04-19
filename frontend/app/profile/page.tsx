'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MessageCircle, Heart, Edit3, LogOut, Settings, ChevronDown, MapPin, BookOpen, Sparkles, Camera, Shield, Star, Award, Trophy, ArrowLeft } from 'lucide-react'
import { ToastContainer, ConfirmModal } from '@/components'
import { useToast } from '@/hooks/useToast'
import { apiClient } from '@/lib/api'
import * as Types from '@/types'

export default function ProfilePage() {
  const [profile, setProfile] = useState<Types.UserProfile | null>(null)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toasts, removeToast, success, info } = useToast()

  useEffect(() => {
    // Reload tokens first
    console.log('📍 Profile page mounted - reloading tokens')
    apiClient.reloadTokens()

    const fetchProfile = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        // Check if on client and has token
        if (typeof window === 'undefined') {
          console.warn('SSR: Skipping profile fetch on server')
          return
        }

        const hasToken = localStorage.getItem('access_token')
        if (!hasToken) {
          console.warn('No token - redirecting to login')
          setError('You need to log in first')
          setTimeout(() => window.location.href = '/auth/login', 1000)
          return
        }

        console.log('👤 Fetching user profile...')
        const profileData = await apiClient.getMyProfile()
        console.log('✅ Profile loaded:', profileData.display_alias)
        setProfile(profileData)
      } catch (err: any) {
        console.error('❌ Profile fetch error:', err)
        
        if (err.response?.status === 401) {
          console.error('Session expired')
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          setError('Session expired. Please log in again.')
          setTimeout(() => window.location.href = '/auth/login', 2000)
          return
        }

        if (err.response?.status === 404) {
          console.error('Profile not found')
          setError('Profile not found. Please complete onboarding.')
          return
        }

        setError('Failed to load your profile')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleLogout = () => {
    setShowLogoutConfirm(true)
  }

  const handleConfirmLogout = () => {
    success('Logged out successfully! 👋')
    setTimeout(() => {
      // In a real app, this would redirect to login
      window.location.href = '/auth/login'
    }, 1500)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0D0A14] flex items-center justify-center safe-bottom">
        <div className="text-center">
          <div className="mb-4 inline-block">
            <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-brand-violet animate-spin" />
          </div>
          <p className="text-white/60">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[#0D0A14] flex items-center justify-center safe-bottom">
        <div className="text-center max-w-sm">
          <p className="text-white/60 mb-6">{error || 'Failed to load profile'}</p>
          <Link href="/dashboard" className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0D0A14] flex flex-col safe-bottom">
      {/* Header */}
      <header className="safe-top px-5 py-4 border-b border-white/5 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="btn btn-icon btn-icon-sm text-white/60 hover:text-white transition-colors"
          aria-label="Go back to dashboard"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-syne font-bold text-white">Profile</h1>
        <Link href="/profile/settings" className="touch-target">
          <Settings className="w-6 h-6 text-white/60 hover:text-white transition-colors" />
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Profile Header with Photo */}
        <div className="relative px-5 py-6 border-b border-white/5">
          {/* Cover Photo Area */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-brand-violet/20 to-transparent" />

          <div className="relative z-10 flex items-start gap-4 mb-6">
            {/* Avatar/Main Photo */}
            <div className="flex-shrink-0 relative group">
              <div className="avatar avatar-lg avatar-glow avatar-ring bg-gradient-to-br from-brand-violet to-brand-violet/50 flex items-center justify-center text-white font-bold text-3xl">
                {profile.display_alias.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Name & Basic Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-3xl font-syne font-bold text-white">{profile.display_alias}</h2>
              </div>

              <p className="text-white/70 text-sm mb-3">
                {profile.faculty} • {profile.year_range}
              </p>

              {profile.tagline && (
                <p className="text-white/80 text-sm mb-4 italic">
                  "{profile.tagline}"
                </p>
              )}

              {/* Quick Stats */}
              <div className="flex gap-4">
                <div className="text-center">
                  <p className="text-xl font-syne font-bold text-brand-gold">{profile.profile_completeness}%</p>
                  <p className="caption text-white/60">Complete</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-4">
            <Link href="/profile/edit" className="flex-1 btn btn-primary btn-sm">
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </Link>
          </div>

          {/* Additional Info */}
          {profile.fun_fact && (
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Fun Fact</p>
              <p className="text-white/80">{profile.fun_fact}</p>
            </div>
          )}

          {profile.favorite_campus_spot && (
            <div className="mt-3 pt-3 border-t border-white/5">
              <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Favorite Campus Spot</p>
              <p className="text-white/80">{profile.favorite_campus_spot}</p>
            </div>
          )}
        </div>

        {/* Profile Completion */}
        <div className="px-5 py-4 border-b border-white/5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-white">Profile Strength</p>
            <p className="text-sm text-white/60">{profile.profile_completeness}%</p>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-violet to-brand-rose transition-all"
              style={{ width: `${profile.profile_completeness}%` }}
            />
          </div>
          {profile.profile_completeness < 100 && (
            <p className="text-xs text-white/60 mt-2">Complete your profile to get more matches!</p>
          )}
        </div>

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="px-5 py-6 border-b border-white/5">
            <h3 className="font-syne font-semibold text-white mb-4">Interests</h3>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest: any) => (
                <span key={interest.id} className="badge bg-brand-violet/30 text-white text-sm px-3 py-1 rounded-full">
                  {interest.interest_detail?.name || interest.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Profile Sections */}
        <div className="px-5 py-6 space-y-6 pb-32">
          {/* About Section */}
          <div className="card">
            <h3 className="font-syne font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-gold" />
              About You
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-white/40 mb-1">Faculty</p>
                <p className="text-white">{profile.faculty}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-white/40 mb-1">Year Range</p>
                <p className="text-white">{profile.year_range}</p>
              </div>
              {profile.current_mood && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-white/40 mb-1">Current Mood</p>
                  <p className="text-white capitalize">{profile.current_mood}</p>
                </div>
              )}
            </div>
          </div>

          {/* Visibility & Privacy */}
          <div className="card">
            <h3 className="font-syne font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-brand-gold" />
              Account Settings
            </h3>
            <div className="space-y-1">
              <Link href="/profile/settings" className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg transition-colors text-white/80 flex items-center justify-between group">
                <span className="group-hover:text-white transition-colors">Privacy settings</span>
                <ChevronDown className="w-4 h-4 text-white/40" />
              </Link>
              <Link href="/profile/settings" className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg transition-colors text-white/80 flex items-center justify-between group">
                <span className="group-hover:text-white transition-colors">Blocked users</span>
                <ChevronDown className="w-4 h-4 text-white/40" />
              </Link>
            </div>
          </div>

          {/* Safety Tips */}
          <div className="alert alert-secondary">
            <span>🛡️</span>
            <div>
              <p className="font-semibold text-white">Stay Safe</p>
              <p className="text-sm text-white/70 mt-1">Never share personal info or payment details with anyone you just met.</p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full btn btn-danger btn-sm"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </main>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        title="Log Out?"
        message="Are you sure you want to log out of your UniMatch account? You can log back in anytime."
        confirmText="Yes, Log Out"
        cancelText="Stay Logged In"
        isDangerous={true}
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  )
}
