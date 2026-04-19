'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Heart, Sparkles } from 'lucide-react'

export default function ProfileCompletePage() {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger animation on mount
    setIsVisible(true)

    // Auto-redirect after 3 seconds
    const timer = setTimeout(() => {
      router.replace('/dashboard')
    }, 3000)

    return () => clearTimeout(timer)
  }, [router])

  const handleContinue = () => {
    router.replace('/dashboard')
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-5 relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="fixed inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-purple via-transparent to-brand-rose animate-pulse" />
      </div>

      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-brand-violet rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 2}s ease-in-out infinite`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 text-center space-y-8 animate-fadeIn">
        {/* Icon */}
        <div className="flex justify-center">
          <div
            className={`transition-all duration-1000 ${
              isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          >
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-rose to-brand-purple opacity-20 animate-pulse" />
              <div className="absolute inset-2 rounded-full bg-gradient-to-br from-brand-rose to-brand-purple opacity-30 blur-lg animate-pulse animation-delay-100" />
              <div className="relative inset-0 flex items-center justify-center">
                <Heart className="w-12 h-12 text-brand-rose fill-current animate-bounce" />
              </div>
            </div>
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-brand-gold" />
            <h1 className="text-lg font-semibold text-brand-gold uppercase tracking-wider">
              You're All Set!
            </h1>
            <Sparkles className="w-5 h-5 text-brand-gold" />
          </div>
          <h2 className="text-5xl font-syne font-black text-white">
            Profile Complete
          </h2>
        </div>

        {/* Description */}
        <p className="text-lg text-white/70 max-w-sm mx-auto leading-relaxed">
          Your profile is ready to go! Time to start discovering amazing people on campus.
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto py-6">
          <div className="p-4 rounded-lg bg-brand-violet/10 border border-brand-violet/30">
            <p className="text-2xl font-bold text-brand-violet">✓</p>
            <p className="text-xs text-white/60 mt-2">Photos Added</p>
          </div>
          <div className="p-4 rounded-lg bg-brand-rose/10 border border-brand-rose/30">
            <p className="text-2xl font-bold text-brand-rose">✓</p>
            <p className="text-xs text-white/60 mt-2">Interests Set</p>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={handleContinue}
          className="btn btn-primary w-full max-w-sm mt-8 transition-all motion-safe:transition-smooth"
        >
          Start Discovering
        </button>

        {/* Footer */}
        <p className="text-sm text-white/40 mt-8">
          <span>Step 7 of 7</span>
          <span className="mx-2">•</span>
          <span>Redirecting in 3 seconds...</span>
        </p>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) translateX(0px);
            opacity: 0;
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.8s ease-out;
        }

        .animation-delay-100 {
          animation-delay: 0.1s;
        }
      `}</style>
    </div>
  )
}
