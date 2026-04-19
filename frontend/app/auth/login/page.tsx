'use client'

import { Button, Input } from '@/components'
import Link from 'next/link'
import { Mail, Lock, Heart } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      console.log('📤 Logging in with:', { email: formData.email, hasPassword: !!formData.password })
      await apiClient.login({ email: formData.email, password: formData.password })
      // Reload tokens to ensure they're available for the next page
      apiClient.reloadTokens()
      console.log('✅ Login successful, redirecting...')
      router.replace('/onboarding/alias')
    } catch (err: any) {
      console.error('❌ Login error:', err)
      
      // Extract detailed error message
      let errorMessage = 'Login failed. Please try again.'
      
      if (err.response?.data) {
        const data = err.response.data
        
        // Try to get structured message
        if (data.message) {
          errorMessage = data.message
        } else if (data.detail) {
          errorMessage = data.detail
        } else if (data.errors) {
          // Handle field-level errors
          const fieldErrors = Object.entries(data.errors)
            .map(([field, msgs]: any) => {
              const messages = Array.isArray(msgs) ? msgs : [msgs]
              return `${field}: ${messages[0]}`
            })
            .join('; ')
          if (fieldErrors) {
            errorMessage = fieldErrors
          }
        }
      }
      
      console.log('Final error message:', errorMessage)
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-5 py-12">
      {/* Background decoration */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-purple via-transparent to-brand-rose" />
      </div>

      {/* Content */}
      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Logo & Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="w-8 h-8 text-brand-rose" />
            <span className="text-2xl font-syne font-bold text-white">
              UniMatch Kenya
            </span>
          </div>
          <h1 className="text-3xl font-syne font-bold text-white">
            Welcome Back
          </h1>
          <p className="text-white/60">
            Sign in to find your perfect campus crush
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-brand-rose/10 border border-brand-rose/30 rounded-lg">
            <p className="text-sm text-brand-rose">{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Field */}
          <div>
            <label className="form-label">Email Address</label>
            <Input
              type="email"
              icon={<Mail className="w-5 h-5" />}
              placeholder="you@university.ac.ke"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="form-label">Password</label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-brand-purple hover:text-brand-purple/80 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              icon={<Lock className="w-5 h-5" />}
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          {/* Submit Button */}
          <Button
            variant="primary"
            size="lg"
            type="submit"
            disabled={isLoading}
            className="w-full mt-6"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Signup Link */}
        <div className="text-center text-sm text-white/60">
          Don't have an account?{' '}
          <Link href="/welcome" className="text-brand-purple hover:text-brand-purple/80 transition-colors font-semibold">
            Create one
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-white/40 space-y-2">
          <p>By signing in, you agree to our</p>
          <div className="flex items-center justify-center gap-1 flex-wrap">
            <Link href="#" className="hover:text-white/60 transition">Terms of Service</Link>
            <span>•</span>
            <Link href="#" className="hover:text-white/60 transition">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
