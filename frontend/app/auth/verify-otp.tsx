'use client'

import { Button, Input } from '@/components'
import { useRouter, useSearchParams } from 'next/navigation'
import { Heart } from 'lucide-react'
import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api'

export default function VerifyOTPPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email')
  
  const [otp, setOtp] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [canResend, setCanResend] = useState(true)
  const [resendTimer, setResendTimer] = useState(0)

  // Handle resend timer countdown
  useEffect(() => {
    if (resendTimer <= 0) {
      setCanResend(true)
      return
    }

    const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendTimer])

  if (!email) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <div className="text-center text-white">
          <p>Invalid request. Redirecting...</p>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    
    try {
      await apiClient.verifyOTP({ email, otp })
      // Reload tokens to ensure they're available for the next page
      apiClient.reloadTokens()
      // Redirect to onboarding (profile setup)
      router.replace('/onboarding/alias')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'OTP verification failed')
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    setIsLoading(true)
    setError('')
    
    try {
      await apiClient.resendOTP(email)
      setCanResend(false)
      setResendTimer(60)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to resend OTP')
    } finally {
      setIsLoading(false)
    }
  }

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
            Verify Email
          </h1>
          <p className="text-white/60">
            We sent a 6-digit code to {email}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-brand-rose/10 border border-brand-rose/30 rounded-lg">
            <p className="text-sm text-brand-rose">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Verification Code</label>
            <Input
              type="text"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              className="text-center text-2xl tracking-widest font-mono"
              required
            />
            <p className="text-xs text-white/40 mt-2">Check your email for the 6-digit code</p>
          </div>

          <Button
            variant="primary"
            size="lg"
            type="submit"
            disabled={isLoading || otp.length < 6}
            className="w-full mt-6"
          >
            {isLoading ? 'Verifying...' : 'Verify Email'}
          </Button>
        </form>

        <div className="text-center text-sm text-white/60">
          Didn't receive the code?{' '}
          {canResend ? (
            <button
              onClick={handleResend}
              disabled={isLoading}
              className="text-brand-purple hover:text-brand-purple/80 font-semibold disabled:opacity-50"
            >
              Resend
            </button>
          ) : (
            <span>
              Resend in <strong>{resendTimer}s</strong>
            </span>
          )}
        </div>

        <div className="text-center text-xs text-white/40">
          <span>Step 1: Verify Email</span>
        </div>
      </div>
    </div>
  )
}
