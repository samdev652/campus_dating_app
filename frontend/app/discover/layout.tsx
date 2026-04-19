/* Placeholder for discover pages structure */
import Link from 'next/link'
import { Heart, MessageSquare, User, LogOut } from 'lucide-react'
import { Container } from '@/components'
import { ReactNode } from 'react'

export default function DiscoverLayout({ children }: { children: ReactNode }) {
  const navItems = [
    { label: 'Discover', href: '/discover', icon: Heart },
    { label: 'Matches', href: '/matches', icon: Heart },
    { label: 'Messages', href: '/messages', icon: MessageSquare },
    { label: 'Profile', href: '/profile', icon: User },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Navigation */}
      <nav className="sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 z-40">
        <Container maxWidth="2xl" className="h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/discover" className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary-600 dark:text-primary-400 fill-current" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">UnMatch</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-700 dark:text-gray-300"
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              )
            })}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </Container>
      </nav>

      {/* Main Content */}
      <main className="py-8">
        {children}
      </main>
    </div>
  )
}
