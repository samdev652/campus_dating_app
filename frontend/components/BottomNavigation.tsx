'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Heart, MessageCircle, User, Compass, Home } from 'lucide-react'
import { useEffect, useState } from 'react'

interface NavLink {
  href: string
  label: string
  icon: React.ReactNode
}

const navLinks: NavLink[] = [
  { href: '/dashboard', label: 'Home', icon: <Home className="w-6 h-6" /> },
  { href: '/discover', label: 'Discover', icon: <Compass className="w-6 h-6" /> },
  { href: '/matches', label: 'Matches', icon: <Heart className="w-6 h-6" /> },
  { href: '/messages', label: 'Messages', icon: <MessageCircle className="w-6 h-6" /> },
  { href: '/profile', label: 'Profile', icon: <User className="w-6 h-6" /> },
]

// Routes that should NOT show the bottom navigation (public/auth pages)
const publicRoutes = [
  '/welcome',
  '/auth/register',
  '/auth/login',
  '/auth/verify-otp',
  '/auth/forgot-password',
  '/onboarding',
]

export function BottomNavigation() {
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    // Check if user is authenticated by checking for access token
    const token = localStorage.getItem('access_token')
    setIsAuthenticated(!!token)
  }, [])

  // Don't render before hydration
  if (!mounted) {
    return null
  }

  // Check if current path is a public route
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  )

  // Only show navigation if user is authenticated AND not on a public route
  if (!isAuthenticated || isPublicRoute) {
    return null
  }

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 md:hidden">
      {navLinks.map((link) => {
        const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
        
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-item ${isActive ? 'active' : ''}`}
          >
            {link.icon}
            <span className="nav-label">{link.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
