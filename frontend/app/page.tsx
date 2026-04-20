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
      <nav className="fixed top-0 w-full bg-[#0D0A14]/80 backdrop-blur border-b border-[#FF4D6D]/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-[#FF4D6D]" />
            <span className="text-xl font-bold text-white font-syne tracking-tight">UniMatch Kenya</span>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/login" className="px-4 py-2 text-gray-300 hover:text-[#FF9BC5] transition font-medium font-dm-sans text-sm">
              Sign In
            </Link>
            <Link href="/auth/register" className="px-6 py-2 bg-gradient-to-r from-[#FF4D6D] to-[#FF6B9D] text-white rounded-lg hover:shadow-lg hover:shadow-[#FF4D6D]/50 transition font-semibold font-syne text-sm tracking-tight">
              Create Account
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF4D6D]/10 to-[#FF6B9D]/10 border border-[#FF4D6D]/30 backdrop-blur-sm">
            <Heart className="w-4 h-4 text-[#FF4D6D] animate-pulse" />
            <span className="text-xs font-semibold text-[#FF9BC5] tracking-wide">
              Find Real Love, Built for Campus Hearts
            </span>
          </div>

          {/* Main Heading */}
          <div className="space-y-6">
            <h1 className="text-6xl sm:text-7xl md:text-8xl font-bold text-white leading-tight font-syne tracking-tight">
              Discover Your<br /><span className="bg-gradient-to-r from-[#FF4D6D] via-[#FF6B9D] to-[#FF4D6D] text-transparent bg-clip-text">True Love</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed font-dm-sans">
              Where meaningful connections bloom. Find someone who truly gets you, shares your dreams, and makes your heart skip a beat.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link href="/auth/register" className="px-8 py-4 bg-gradient-to-r from-[#FF4D6D] to-[#FF6B9D] text-white font-bold rounded-lg hover:shadow-lg hover:shadow-[#FF4D6D]/50 transition text-center font-syne tracking-tight">
              Start Your Love Story
            </Link>
            <button className="px-8 py-4 border border-[#FF4D6D]/30 text-[#FF9BC5] font-semibold rounded-lg hover:bg-[#FF4D6D]/5 transition font-syne tracking-tight">
              See How It Works
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#0D0A14] to-[#1A1528]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white font-syne tracking-tight">Why Hearts Beat for UniMatch</h2>
            <p className="text-lg text-gray-400 font-dm-sans">
              Designed to spark real connections and meaningful love stories
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Heart,
                title: 'Soulmate Matching',
                description: 'Love-based algorithms connect you with your perfect match.',
              },
              {
                icon: Users,
                title: 'Genuine Hearts',
                description: 'Only verified students ready for real relationships.',
              },
              {
                icon: Shield,
                title: 'Love Safely',
                description: 'Your trust and security matter most to us.',
              },
              {
                icon: Zap,
                title: 'Spark Instantly',
                description: 'Real-time conversations that ignite connections.',
              },
            ].map((feature, idx) => (
              <div key={idx} className="bg-gradient-to-br from-[#1A1528] to-[#2D1B3D] p-6 rounded-lg border border-[#FF4D6D]/20 hover:border-[#FF4D6D]/50 hover:shadow-lg hover:shadow-[#FF4D6D]/20 transition">
                <feature.icon className="w-8 h-8 text-[#FF4D6D] mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2 font-syne">{feature.title}</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section - Removed hardcoded stats for newly launched product */}

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-3 font-syne tracking-tight">Love Stories from UniMatch</h2>
            <p className="text-lg text-gray-400 font-dm-sans">Real connections. Real relationships. Real love.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Sarah M.',
                school: 'Kabarak University',
                text: 'I found my soulmate on UniMatch. Now we\'re planning our future together. This app gave me real love. ❤️',
              },
              {
                name: 'John K.',
                school: 'Kabarak University',
                text: 'Met the person who actually understands me. Finally found someone who makes my heart race.',
              },
              {
                name: 'Emily N.',
                school: 'Kabarak University',
                text: 'They say you\'ll know when you meet the one. I knew the moment we matched. Still can\'t believe my luck.',
              },
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-gradient-to-br from-[#1A1528] to-[#2D1B3D] p-7 rounded-lg border border-[#FF4D6D]/20 hover:border-[#FF4D6D]/50 transition">
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, i) => <Heart key={i} className="w-4 h-4 text-[#FF4D6D] fill-[#FF4D6D]" />)}
                </div>
                <p className="text-gray-300 mb-5 leading-relaxed italic">"{testimonial.text}"</p>
                <p className="font-semibold text-white font-syne text-base">{testimonial.name}</p>
                <p className="text-sm text-[#FF9BC5] font-dm-sans">{testimonial.school}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-[#2D1B3D] to-[#1A1528] text-white border-t border-[#FF4D6D]/20">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <h2 className="text-5xl sm:text-6xl font-bold font-syne tracking-tight">Your Love Story Begins Here</h2>
          <p className="text-lg text-gray-300 leading-relaxed font-dm-sans">
            Join thousands of Kenyan students who found genuine love and meaningful connections on UniMatch.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth/register" className="px-8 py-4 bg-gradient-to-r from-[#FF4D6D] to-[#FF6B9D] text-white font-bold rounded-lg hover:shadow-lg hover:shadow-[#FF4D6D]/50 transition font-syne tracking-tight text-center">
              Create Your Love Profile
            </Link>
            <button className="px-8 py-4 border border-[#FF4D6D]/30 text-[#FF9BC5] font-semibold rounded-lg hover:bg-[#FF4D6D]/5 transition font-syne tracking-tight">
              Watch Stories
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-gray-400 py-16 px-4 sm:px-6 lg:px-8 border-t border-[#FF4D6D]/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-[#FF4D6D]" />
                <span className="font-bold text-white font-syne text-lg">UniMatch Kenya</span>
              </div>
              <p className="text-sm leading-relaxed">Where Kenyan students find true love and meaningful connections.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 font-syne">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-[#FF4D6D] transition">Features</a></li>
                <li><a href="#" className="hover:text-[#FF4D6D] transition">Safety</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 font-syne">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-[#FF4D6D] transition">About</a></li>
                <li><a href="#" className="hover:text-[#FF4D6D] transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4 font-syne">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-[#FF4D6D] transition">Privacy</a></li>
                <li><a href="#" className="hover:text-[#FF4D6D] transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-sm">&copy; 2026 UniMatch Kenya. Finding love on campus.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
