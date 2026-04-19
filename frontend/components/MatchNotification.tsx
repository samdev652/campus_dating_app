'use client'

import { Heart, MessageCircle, X } from 'lucide-react'
import { Button } from './Button'

interface MatchNotificationProps {
  matchName: string
  matchInitials: string
  onClose: () => void
  onMessage: () => void
}

export function MatchNotification({
  matchName,
  matchInitials,
  onClose,
  onMessage,
}: MatchNotificationProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 space-y-6 text-center animate-slide-up">
        {/* Heart Animation */}
        <div className="flex justify-center">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 flex items-center justify-center">
              <Heart className="w-20 h-20 fill-red-500 text-red-500 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">It's a Match! 🎉</h2>
          <p className="text-gray-600 dark:text-gray-400">
            You and <span className="font-semibold text-gray-900 dark:text-gray-100">{matchName}</span> both liked each other!
          </p>
        </div>

        {/* Avatar */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            {matchInitials}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="secondary-outline"
            fullWidth
            onClick={onClose}
            className="flex gap-2"
          >
            <X className="w-5 h-5" />
            Keep Swiping
          </Button>
          <Button
            variant="primary"
            fullWidth
            onClick={onMessage}
            className="flex gap-2"
          >
            <MessageCircle className="w-5 h-5" fill="currentColor" />
            Send Message
          </Button>
        </div>
      </div>
    </div>
  )
}
