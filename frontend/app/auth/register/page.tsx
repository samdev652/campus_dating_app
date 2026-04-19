'use client'

import { Button, Input } from '@/components'
import Link from 'next/link'
import { Mail, Lock, Heart } from 'lucide-react'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '', 
    passwordConfirm: '' 
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const validatePassword = (pwd: string) => {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/
    return regex.test(pwd)
  }

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Don't allow multiple submissions
    if (isLoading) {
      console.log('Submit already in progress, ignoring duplicate')
      return
    }
    
    setError('')
    console.log('Form submitted, starting registration...')

    // Validate inputs first
    if (!formData.email.trim()) {
      setError('Email is required')
      return
    }

    if (formData.password !== formData.passwordConfirm) {
      setError('Passwords do not match')
      return
    }

    if (!validatePassword(formData.password)) {
      setError('Password must have 8+ characters, uppercase, number, and special character')
      return
    }

    setIsLoading(true)

    try {
      console.log('Calling registration API...')
      const response = await apiClient.register({ 
        email: formData.email, 
        password: formData.password, 
        password_confirm: formData.passwordConfirm 
      })
      
      console.log('Registration response:', response)
      
      // Success! Redirect to login page
      console.log('Redirecting to login page...')
      router.push('/auth/login')
    } catch (err: any) {
      console.error('Registration error:', err)
      
      // Extract detailed error message from response
      let errorMessage = 'Registration failed. Please try again.'
      
      if (err.response?.data) {
        const data = err.response.data
        
        // Try to get API error message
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
      } else if (err.message) {
        errorMessage = err.message
      }
      
      console.log('Final error message:', errorMessage)
      setError(errorMessage)
      setIsLoading(false)
    }
  }, [isLoading, formData, router])

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-5 py-12">
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-purple via-transparent to-brand-rose" />
      </div>

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="w-8 h-8 text-brand-rose" />
            <span className="text-2xl font-syne font-bold text-white">
              UniMatch Kenya
            </span>
          </div>
          <h1 className="text-3xl font-syne font-bold text-white">
            Create Account
          </h1>
          <p className="text-white/60">
            Join thousands of campus students
          </p>
        </div>

        {error && (
          <div className="p-4 bg-brand-rose/10 border border-brand-rose/30 rounded-lg">
            <p className="text-sm text-brand-rose">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Email Address</label>
            <Input
              type="email"
              icon={<Mail className="w-5 h-5" />}
              placeholder="you@university.ac.ke"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <Input
              type="password"
              icon={<Lock className="w-5 h-5" />}
              placeholder="Min 8 characters"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="form-label">Confirm Password</label>
            <Input
              type="password"
              icon={<Lock className="w-5 h-5" />}
              placeholder="Confirm password"
              value={formData.passwordConfirm}
              onChange={(e) => setFormData({ ...formData, passwordConfirm: e.target.value })}
              disabled={isLoading}
              required
            />
          </div>

          <div className="bg-brand-violet/10 border border-brand-violet/30 rounded-lg p-3 text-xs text-white/70">
            <p className="font-semibold text-white/80 mb-2">Password requirements:</p>
            <ul className="space-y-1 ml-4">
              <li>✓ At least 8 characters</li>
              <li>✓ One uppercase letter</li>
              <li>✓ One number</li>
              <li>✓ One special character (!@#$%^&*)</li>
            </ul>
          </div>

          <Button
            variant="primary"
            size="lg"
            type="submit"
            disabled={isLoading}
            className="w-full mt-6"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="text-center text-sm text-white/60">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-brand-purple hover:text-brand-purple/80 font-semibold">
            Sign in
          </Link>
        </div>

        <div className="text-center text-xs text-white/40">
          <p>By signing up, you agree to our</p>
          <div className="flex items-center justify-center gap-1 flex-wrap mt-1">
            <Link href="#" className="hover:text-white/60">Terms</Link>
            <span>•</span>
            <Link href="#" className="hover:text-white/60">Privacy</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
