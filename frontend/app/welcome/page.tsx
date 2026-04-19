'use client'

import Link from 'next/link'

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-5 py-8 relative overflow-hidden">
      {/* Background glow effect */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, rgba(123, 47, 255, 0.1) 0%, transparent 70%)',
          animation: 'pulse 4s ease-in-out infinite',
        }}
      />

      <div className="relative z-10 text-center space-y-8 max-w-sm">
        {/* Logo/Wordmark */}
        <div className="animate-slide-down">
          <h1 className="text-6xl font-syne font-bold text-white mb-2">UnMatch</h1>
          <p className="text-sm font-dm-sans tracking-widest text-brand-slate uppercase">
            Kenya
          </p>
        </div>

        {/* Tagline */}
        <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <p className="text-xl text-white/70 font-dm-sans leading-relaxed">
            Your campus. Anonymous. Real.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="space-y-4 pt-12 animate-pop-in" style={{ animationDelay: '0.2s' }}>
          <Link
            href="/auth/register"
            className="btn btn-primary w-full"
          >
            Get Started
          </Link>
          <Link
            href="/auth/login"
            className="btn btn-ghost w-full"
          >
            I already have an account
          </Link>
        </div>

        {/* Feature hints */}
        <div className="pt-12 space-y-3 text-sm text-white/50 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
            </svg>
            <span>100% Anonymous Connection</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
            </svg>
            <span>Campus-Only Community</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
            </svg>
            <span>Real Connections Begin Here</span>
          </div>
        </div>
      </div>
    </div>
  )
}
