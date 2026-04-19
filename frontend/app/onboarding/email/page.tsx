'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function EmailVerificationPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [isValid, setIsValid] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const validateEmail = (value: string) => {
    setEmail(value)
    const isKabarakEmail = value.toLowerCase().endsWith('@kabarak.ac.ke')
    setIsValid(isKabarakEmail)
    
    if (value && !isKabarakEmail) {
      setErrorMessage('Please use your @kabarak.ac.ke email address')
    } else {
      setErrorMessage('')
    }
  }

  const handleContinue = () => {
    if (isValid) {
      router.push('/onboarding/verify')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isValid) {
      handleContinue()
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col px-5 py-8">
      {/* Progress Indicator */}
      <div className="mb-12 mt-8">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="relative">
            <svg className="w-10 h-10" viewBox="0 0 40 40">
              <circle
                cx="20"
                cy="20"
                r="18"
                fill="rgba(123, 47, 255, 0.1)"
                stroke="#7B2FFF"
                strokeWidth="2"
              />
              <text
                x="20"
                y="24"
                textAnchor="middle"
                className="font-syne font-bold"
                fill="white"
                fontSize="16"
              >
                1
              </text>
            </svg>
          </div>
          <div className="w-8 h-0.5 bg-brand-dark-tertiary" />
          <div className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-white/20">
            <span className="text-white/40 font-syne font-bold">2</span>
          </div>
          <div className="w-8 h-0.5 bg-brand-dark-tertiary" />
          <div className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-white/20">
            <span className="text-white/40 font-syne font-bold">3</span>
          </div>
        </div>
        <div className="h-1 bg-brand-dark-tertiary rounded-full overflow-hidden" style={{ width: '100%' }}>
          <div
            className="h-full bg-gradient-to-r from-brand-violet to-brand-gold transition-all duration-500"
            style={{ width: '33%' }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="space-y-4 text-center max-w-sm">
          <h1 className="text-5xl font-syne font-bold text-white">Prove you're Kabarak.</h1>
          <p className="text-white/70 font-dm-sans text-base">
            Only @kabarak.ac.ke email addresses are accepted on UnMatch Kenya.
          </p>
        </div>

        {/* Email Input */}
        <div className="w-full max-w-sm space-y-3">
          <div
            className={`input-field group ${
              isValid ? 'border-brand-rose bg-brand-rose/5 focus-within:bg-brand-rose/10' : 
              errorMessage ? 'border-red-500/60 bg-red-500/5' : ''
            }`}
          >
            <svg className="input-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <input
              type="email"
              placeholder="you@kabarak.ac.ke"
              value={email}
              onChange={(e) => validateEmail(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full"
            />
            {isValid && (
              <svg className="w-5 h-5 text-brand-rose flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </div>

          {errorMessage && (
            <div className="animate-slide-down text-sm text-red-500/70">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={!isValid}
          className="btn btn-primary w-full max-w-sm transition-all motion-safe:transition-smooth"
        >
          Continue
        </button>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-white/40">
        <p>Step 1 of 7</p>
      </div>
    </div>
  )
}
