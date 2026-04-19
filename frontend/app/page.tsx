'use client'

import Link from 'next/link'
import { Heart, Zap, Shield, Users, ArrowRight, Sparkles } from 'lucide-react'
import { useState } from 'react'

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#0D0A14]">
      {/* Fixed Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#0D0A14] via-[#1A1528] to-[#0D0A14] -z-20" />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-[#0D0A14]/80 backdrop-blur border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-[#FF4D6D]" />
            <span className="text-xl font-bold text-white font-syne">UniMatch Kenya</span>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/login" className="px-4 py-2 text-gray-300 hover:text-white transition font-medium">
              Sign In
            </Link>
            <Link href="/auth/register" className="px-6 py-2 bg-gradient-to-r from-[#7B2FFF] to-[#5a1fb8] text-white rounded-lg hover:shadow-lg hover:shadow-[#7B2FFF]/50 transition font-medium">
              Create Account
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
            <Sparkles className="w-4 h-4 text-[#7B2FFF]" />
            <span className="text-sm font-semibold text-gray-300">
              Kenya's #1 Campus Dating App
            </span>
          </div>

          {/* Main Heading */}
          <div className="space-y-4">
            <h1 className="text-6xl sm:text-7xl font-bold text-white leading-tight font-syne">
              Find Your Perfect<br />Campus Crush
            </h1>
            
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Connect with real Kenyan students. Fast matching. Safe. For everyone on campus.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth/register" className="px-8 py-3 bg-gradient-to-r from-[#7B2FFF] to-[#5a1fb8] text-white font-bold rounded-lg hover:shadow-lg hover:shadow-[#7B2FFF]/50 transition">
              Start Matching
            </Link>
            <button className="px-8 py-3 border border-white/20 text-white font-bold rounded-lg hover:bg-white/5 transition">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#0D0A14] to-[#1A1528]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-white font-syne">Why Students Love UniMatch</h2>
            <p className="text-lg text-gray-400">
              Built by students, for students
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Heart,
                title: 'Smart Matching',
                description: 'Find compatible matches based on interests.',
              },
              {
                icon: Users,
                title: 'Campus Verified',
                description: 'Only verified Kenyan university students.',
              },
              {
                icon: Shield,
                title: 'Safe & Secure',
                description: 'Your privacy comes first.',
              },
              {
                icon: Zap,
                title: 'Instant Chat',
                description: 'Real-time messaging with matches.',
              },
            ].map((feature, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
                <feature.icon className="w-8 h-8 text-red-500 mb-3" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section - Removed hardcoded stats for newly launched product */}

      {/* Testimonials Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">What Students Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Sarah M.',
                school: 'Kabarak University',
                text: 'Found my soulmate on UniMatch! Love it ❤️',
              },
              {
                name: 'John K.',
                school: 'Kabarak University',
                text: 'Super easy to use and genuinely safe.',
              },
              {
                name: 'Emily N.',
                school: 'Kabarak University',
                text: 'Met amazing people with real intentions.',
              },
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-gray-700 dark:text-gray-300 mb-4">"{testimonial.text}"</p>
                <p className="font-semibold text-gray-900 dark:text-white">{testimonial.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.school}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900 text-white">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Ready to Find Your Match?</h2>
          <p className="text-lg text-gray-300">
            Join thousands of campus students finding real connections.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth/register" className="px-8 py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 transition">
              Create Your Profile
            </Link>
            <button className="px-8 py-3 border border-white text-white font-bold rounded-lg hover:bg-white/10 transition">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-gray-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-red-500" />
                <span className="font-bold text-white">UniMatch Kenya</span>
              </div>
              <p className="text-sm">The campus dating platform for Kenyan students.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Features</a></li>
                <li><a href="#" className="hover:text-white transition">Safety</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center">
            <p>&copy; 2026 UniMatch Kenya. Made for Kenyan campus students.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
