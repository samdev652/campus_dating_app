'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import { ReactNode } from 'react'

const onboardingSteps = [
  { path: '/onboarding/alias', step: 1, title: 'Profile Setup' },
  { path: '/onboarding/avatar', step: 2, title: 'Avatar' },
  { path: '/onboarding/complete', step: 3, title: 'Complete' },
]

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check authentication and set current step
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      router.replace('/auth/login')
      return
    }
    setIsAuthenticated(true)

    // Find current step
    const step = onboardingSteps.find(s => s.path === pathname)
    if (step) {
      setCurrentStep(step.step)
    }
  }, [pathname, router])

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 py-4 px-5">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-brand-rose fill-current" />
            <span className="text-xl font-bold text-white">UniMatch Kenya</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="h-1 bg-brand-dark-tertiary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-violet to-brand-rose transition-all duration-500"
              style={{ width: `${(currentStep / 3) * 100}%` }}
            />
          </div>
          <p className="text-xs text-white/40">
            Step {currentStep} of 3
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-5 py-8">
        {children}
      </main>
    </div>
  )
}
