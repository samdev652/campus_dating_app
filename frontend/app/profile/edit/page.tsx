'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, Save, X, Plus, Trash2, Upload } from 'lucide-react'
import { Button, Input } from '@/components'
import { useToast } from '@/hooks/useToast'

interface EditProfile {
  name: string
  age: number
  bio: string
  interests: string[]
  location: string
  faculty: string
  year: string
  lookingFor: string
  heightCm: number
  religion: string
  drinkFrequency: string
  smokeFrequency: string
}

const INITIAL_PROFILE: EditProfile = {
  name: 'Sarah',
  age: 20,
  bio: 'Philosophy major obsessed with poetry and late night conversations ☕',
  interests: ['Reading', 'Photography', 'Coffee', 'Philosophy', 'Travel', 'Hiking'],
  location: 'Kabarak, Kenya',
  faculty: 'Arts',
  year: '2nd Year',
  lookingFor: 'Friends & Relationships',
  heightCm: 165,
  religion: 'Christian',
  drinkFrequency: 'Socially',
  smokeFrequency: 'Never',
}

const AVAILABLE_INTERESTS = [
  'Reading', 'Writing', 'Photography', 'Art', 'Music', 'Singing', 'Dancing',
  'Cooking', 'Hiking', 'Traveling', 'Coffee', 'Gaming', 'Sports', 'Fitness',
  'Yoga', 'Meditation', 'Movies', 'Theater', 'Philosophy', 'Volunteering',
  'Beach', 'Mountains', 'Adventure', 'Camping', 'Technology', 'Innovation',
]

export default function EditProfilePage() {
  const [profile, setProfile] = useState<EditProfile>(INITIAL_PROFILE)
  const [newInterest, setNewInterest] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const { success, error } = useToast()

  const handleInputChange = (field: keyof EditProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handleAddInterest = (interest: string) => {
    if (!profile.interests.includes(interest)) {
      setProfile(prev => ({
        ...prev,
        interests: [...prev.interests, interest]
      }))
    }
  }

  const handleRemoveInterest = (interest: string) => {
    setProfile(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSaving(false)
    success('Profile updated successfully! 🎉')
  }

  return (
    <div className="min-h-screen bg-[#0D0A14] flex flex-col safe-bottom">
      {/* Header */}
      <header className="safe-top px-5 py-4 border-b border-white/5 flex items-center justify-between bg-[#0D0A14]/95 sticky top-0 z-40">
        <Link href="/profile" className="touch-target">
          <ChevronLeft className="w-6 h-6 text-white" />
        </Link>
        <h1 className="text-xl font-syne font-bold text-white">Edit Profile</h1>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="touch-target flex items-center gap-2 text-[#7B2FFF] hover:text-[#8A3FFF] disabled:opacity-50 transition-colors"
        >
          <Save className="w-5 h-5" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="px-5 py-6 space-y-6">
          {/* Basic Info Section */}
          <div className="space-y-4">
            <h2 className="font-syne font-semibold text-white text-lg">Basic Information</h2>
            
            <div>
              <label className="label mb-2">Name</label>
              <Input
                type="text"
                value={profile.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label mb-2">Age</label>
                <Input
                  type="number"
                  min="18"
                  max="80"
                  value={profile.age}
                  onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                />
              </div>
              <div>
                <label className="label mb-2">Height (cm)</label>
                <Input
                  type="number"
                  value={profile.heightCm}
                  onChange={(e) => handleInputChange('heightCm', parseInt(e.target.value))}
                />
              </div>
            </div>

            <div>
              <label className="label mb-2">Location</label>
              <Input
                type="text"
                value={profile.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="City, Country"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label mb-2">Faculty</label>
                <select
                  value={profile.faculty}
                  onChange={(e) => handleInputChange('faculty', e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#7B2FFF]"
                >
                  <option>Arts</option>
                  <option>Science</option>
                  <option>Engineering</option>
                  <option>Commerce</option>
                  <option>Medicine</option>
                  <option>Law</option>
                </select>
              </div>
              <div>
                <label className="label mb-2">Year</label>
                <select
                  value={profile.year}
                  onChange={(e) => handleInputChange('year', e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#7B2FFF]"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>Graduated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-4">
            <h2 className="font-syne font-semibold text-white text-lg">About You</h2>
            
            <div>
              <label className="label mb-2">Bio ({profile.bio.length}/500)</label>
              <textarea
                value={profile.bio}
                onChange={(e) => handleInputChange('bio', e.target.value.slice(0, 500))}
                placeholder="Tell people about yourself..."
                maxLength={500}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#7B2FFF] resize-none h-24"
              />
              <p className="text-xs text-white/50 mt-1">Make it interesting and genuine!</p>
            </div>

            <div>
              <label className="label mb-2">What are you looking for?</label>
              <select
                value={profile.lookingFor}
                onChange={(e) => handleInputChange('lookingFor', e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#7B2FFF]"
              >
                <option>Friends & Relationships</option>
                <option>Serious Relationship</option>
                <option>Casual Dating</option>
                <option>Friendships</option>
              </select>
            </div>
          </div>

          {/* Lifestyle */}
          <div className="space-y-4">
            <h2 className="font-syne font-semibold text-white text-lg">Lifestyle</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label mb-2">Religion</label>
                <select
                  value={profile.religion}
                  onChange={(e) => handleInputChange('religion', e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#7B2FFF]"
                >
                  <option>Christian</option>
                  <option>Muslim</option>
                  <option>Hindu</option>
                  <option>Buddhist</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label mb-2">Drinking</label>
                <select
                  value={profile.drinkFrequency}
                  onChange={(e) => handleInputChange('drinkFrequency', e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#7B2FFF]"
                >
                  <option>Never</option>
                  <option>Socially</option>
                  <option>Often</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="label mb-2">Smoking</label>
                <select
                  value={profile.smokeFrequency}
                  onChange={(e) => handleInputChange('smokeFrequency', e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#7B2FFF]"
                >
                  <option>Never</option>
                  <option>Socially</option>
                  <option>Regularly</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-4">
            <h2 className="font-syne font-semibold text-white text-lg">Interests</h2>
            
            <div>
              <p className="text-sm text-white/70 mb-3">Selected ({profile.interests.length})</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.interests.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => handleRemoveInterest(interest)}
                    className="tag bg-[#7B2FFF] text-white flex items-center gap-2 hover:bg-[#8A3FFF] transition-colors"
                  >
                    {interest}
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm text-white/70 mb-3">Browse & Add</p>
              <div className="grid grid-cols-2 gap-2">
                {AVAILABLE_INTERESTS.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => handleAddInterest(interest)}
                    disabled={profile.interests.includes(interest)}
                    className={`px-3 py-2 rounded-lg text-sm transition-all ${
                      profile.interests.includes(interest)
                        ? 'bg-white/5 text-white/40 cursor-not-allowed'
                        : 'bg-white/10 text-white hover:bg-white/20 active:scale-95'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full py-3 bg-gradient-to-r from-[#7B2FFF] to-[#FF4D6D] text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-[#7B2FFF]/50 disabled:opacity-50 transition-all mb-6"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </main>
    </div>
  )
}
