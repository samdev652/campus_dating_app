/* Placeholder for auth pages structure */
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { Container } from '@/components'
import { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 py-4">
        <Container>
          <Link href="/" className="flex items-center gap-2 w-fit">
            <Heart className="w-6 h-6 text-primary-600 dark:text-primary-400 fill-current" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">UniMatch Kenya</span>
          </Link>
        </Container>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center py-8">
        <Container maxWidth="sm">
          {children}
        </Container>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
        <p>&copy; 2026 UniMatch Kenya. All rights reserved.</p>
      </footer>
    </div>
  )
}
