'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button, Input } from '@/components'
import {
  ChevronLeft,
  Bell,
  Lock,
  Shield,
  Trash2,
  LogOut,
  Moon,
  Volume2,
} from 'lucide-react'

interface SettingsSection {
  title: string
  description: string
  items: SettingItem[]
}

interface SettingItem {
  id: string
  label: string
  description?: string
  type: 'toggle' | 'select' | 'button'
  value?: boolean | string
}

export default function SettingsPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [privateProfile, setPrivateProfile] = useState(false)

  const settingsSections: SettingsSection[] = [
    {
      title: 'Notifications',
      description: 'Control how you receive updates',
      items: [
        {
          id: 'notifications',
          label: 'Push Notifications',
          description: 'Receive notifications for matches and messages',
          type: 'toggle',
          value: notificationsEnabled,
        },
        {
          id: 'sound',
          label: 'Sound Effects',
          description: 'Play sound when you get a match',
          type: 'toggle',
          value: soundEnabled,
        },
      ],
    },
    {
      title: 'Appearance',
      description: 'How the app looks and feels',
      items: [
        {
          id: 'darkMode',
          label: 'Dark Mode',
          description: 'Easier on the eyes at night',
          type: 'toggle',
          value: darkMode,
        },
      ],
    },
    {
      title: 'Privacy & Security',
      description: 'Manage your privacy and account security',
      items: [
        {
          id: 'private',
          label: 'Private Profile',
          description: 'Only people you like can see your full profile',
          type: 'toggle',
          value: privateProfile,
        },
      ],
    },
  ]

  const handleToggle = (id: string) => {
    switch (id) {
      case 'notifications':
        setNotificationsEnabled(!notificationsEnabled)
        break
      case 'sound':
        setSoundEnabled(!soundEnabled)
        break
      case 'darkMode':
        setDarkMode(!darkMode)
        break
      case 'private':
        setPrivateProfile(!privateProfile)
        break
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark pb-28">
      {/* Header */}
      <div className="border-b border-white/10 px-5 py-4 flex items-center gap-4">
        <Link
          href="/profile"
          className="touch-target text-white/60 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-lg font-syne font-bold text-white">Settings</h1>
      </div>

      {/* Settings Sections */}
      <div className="divide-y divide-white/10">
        {settingsSections.map((section) => (
          <div key={section.title} className="px-5 py-6 space-y-4">
            <div>
              <h2 className="text-lg font-syne font-bold text-white">
                {section.title}
              </h2>
              <p className="text-sm text-white/50 mt-1">
                {section.description}
              </p>
            </div>

            <div className="space-y-3">
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className="card flex items-center justify-between"
                >
                  <div className="flex-1">
                    <p className="font-medium text-white">
                      {item.label}
                    </p>
                    {item.description && (
                      <p className="text-xs text-white/50 mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {item.type === 'toggle' && (
                    <button
                      onClick={() => handleToggle(item.id)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        item.value ? 'bg-brand-rose' : 'bg-white/20'
                      }`}
                    >
                      <div
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          item.value ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Account Section */}
      <div className="px-5 py-6 space-y-4">
        <h2 className="text-lg font-syne font-bold text-white">
          Account
        </h2>

        <div className="space-y-3">
          {/* Change Password */}
          <div className="card hover:bg-white/10 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-brand-purple" />
                <div>
                  <p className="font-medium text-white">Change Password</p>
                  <p className="text-xs text-white/50 mt-1">
                    Update your password regularly
                  </p>
                </div>
              </div>
              <span className="text-white/30">→</span>
            </div>
          </div>

          {/* Two Factor Auth */}
          <div className="card hover:bg-white/10 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-brand-gold" />
                <div>
                  <p className="font-medium text-white">
                    Two Factor Authentication
                  </p>
                  <p className="text-xs text-white/50 mt-1">
                    Not enabled
                  </p>
                </div>
              </div>
              <span className="text-white/30">→</span>
            </div>
          </div>

          {/* Blocked Users */}
          <div className="card hover:bg-white/10 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-brand-rose" />
                <div>
                  <p className="font-medium text-white">Blocked Users</p>
                  <p className="text-xs text-white/50 mt-1">
                    Manage your blocked list
                  </p>
                </div>
              </div>
              <span className="text-white/30">→</span>
            </div>
          </div>
        </div>
      </div>

      {/* App Section */}
      <div className="px-5 py-6 space-y-4">
        <h2 className="text-lg font-syne font-bold text-white">
          App
        </h2>

        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/70">App Version</p>
            <p className="text-sm font-mono text-white/50">1.0.0</p>
          </div>
          <div className="h-px bg-white/10" />
          <button className="w-full text-left text-sm text-white/70 hover:text-white transition-colors">
            View Changelog
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="px-5 py-6 space-y-4">
        <h2 className="text-lg font-syne font-bold text-brand-rose">
          Danger Zone
        </h2>

        <div className="space-y-3">
          {/* Log Out */}
          <Button
            variant="secondary"
            size="lg"
            className="w-full flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Log Out
          </Button>

          {/* Delete Account */}
          <button className="w-full px-4 py-3 border border-white/20 rounded-lg text-brand-rose font-medium hover:bg-white/5 transition-colors flex items-center justify-center gap-2">
            <Trash2 className="w-5 h-5" />
            Delete Account
          </button>
          <p className="text-xs text-white/40 text-center">
            This action cannot be undone. All your data will be permanently deleted.
          </p>
        </div>
      </div>
    </div>
  )
}
