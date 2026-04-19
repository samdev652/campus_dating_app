'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { Upload, X } from 'lucide-react'

const faculties = [
  { value: 'law', label: 'Law' },
  { value: 'business', label: 'Business' },
  { value: 'education', label: 'Education' },
  { value: 'science_tech', label: 'Science & Technology' },
  { value: 'music_arts', label: 'Music & Arts' },
  { value: 'humanities', label: 'Humanities' },
  { value: 'engineering', label: 'Engineering' },
]

const yearRanges = [
  { value: '1_2', label: '1st or 2nd Year' },
  { value: '2_3', label: '2nd or 3rd Year' },
  { value: '3_4', label: '3rd or 4th Year' },
  { value: '4_5', label: '4th or 5th Year' },
]

export default function AliasCreationPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [alias, setAlias] = useState('')
  const [tagline, setTagline] = useState('')
  const [faculty, setFaculty] = useState('science_tech')
  const [yearRange, setYearRange] = useState('1_2')
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const maxAliasLength = 20
  const maxTaglineLength = 150
  const maxPhotos = 2

  // Reload tokens on mount to ensure authentication is available
  useEffect(() => {
    console.log('📍 Onboarding page mounted - reloading tokens')
    apiClient.reloadTokens()
  }, [])

  const handleContinue = async () => {
    if (alias.trim().length < 3) {
      setError('Alias must be at least 3 characters')
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      console.log('� Ensuring tokens are available...')
      apiClient.reloadTokens() // Reload tokens to ensure authentication
      
      console.log('📤 Updating profile')
      
      // Build profile data - only include non-empty fields
      const profileData: any = {
        display_alias: alias.trim(),
        faculty,
        year_range: yearRange,
      }
      
      // Only include tagline if it's not empty
      if (tagline.trim()) {
        profileData.tagline = tagline.trim()
      }
      
      console.log('Profile data to send:', profileData)
      
      // First, update profile - CRITICAL STEP
      let profileResponse
      try {
        profileResponse = await apiClient.updateMyProfile(profileData)
        console.log('✅ Profile updated successfully:', profileResponse)
      } catch (profileError: any) {
        console.error('❌ Profile update failed:', profileError)
        throw profileError
      }

      // Then upload photos if any (optional - don't fail if photos error)
      if (photos.length > 0) {
        console.log(`📸 Uploading ${photos.length} photos...`)
        try {
          for (const photo of photos) {
            try {
              const photoResponse = await apiClient.uploadProfilePhoto(photo)
              console.log('✅ Photo uploaded:', photoResponse)
            } catch (photoError: any) {
              console.warn('⚠️ Failed to upload a photo, but continuing:', photoError)
              // Don't fail the whole flow if one photo fails
            }
          }
        } catch (photoError: any) {
          console.warn('⚠️ Photo upload issues, but profile saved successfully')
        }
      }

      console.log('🎯 Navigating to avatar setup...')
      setIsLoading(false)
      // Small delay to ensure state updates before navigation
      setTimeout(() => {
        router.replace('/onboarding/avatar')
      }, 100)
    } catch (err: any) {
      console.error('❌ Failed to save profile:', err)
      console.error('Error response:', err.response?.data)
      console.error('Error status:', err.response?.status)
      console.error('Error message:', err.message)
      
      // Detailed error handling
      let errorMessage = 'Failed to save your profile. Please try again.'
      
      if (err.response?.status === 401) {
        errorMessage = 'Your session expired. Please log in again.'
      } else if (err.response?.status === 400) {
        // Check for specific field validation errors
        const data = err.response.data
        if (typeof data === 'object' && data !== null) {
          // Handle field-specific errors from DRF
          if (data.display_alias) {
            const aliasError = Array.isArray(data.display_alias) ? data.display_alias[0] : data.display_alias
            errorMessage = `Alias: ${aliasError}`
          } else if (data.faculty) {
            const facultyError = Array.isArray(data.faculty) ? data.faculty[0] : data.faculty
            errorMessage = `Faculty: ${facultyError}`
          } else if (data.year_range) {
            const yearError = Array.isArray(data.year_range) ? data.year_range[0] : data.year_range
            errorMessage = `Year: ${yearError}`
          } else if (data.tagline) {
            const taglineError = Array.isArray(data.tagline) ? data.tagline[0] : data.tagline
            errorMessage = `Tagline: ${taglineError}`
          } else if (data.error) {
            errorMessage = data.error
          } else if (data.detail) {
            errorMessage = data.detail
          } else {
            // Show all validation errors
            const errors = Object.entries(data)
              .map(([field, msg]: any) => {
                const errorText = Array.isArray(msg) ? msg.join(', ') : msg
                return `${field}: ${errorText}`
              })
              .join(' | ')
            errorMessage = `Validation: ${errors}`
          }
        }
      } else if (err.response?.status === 404) {
        errorMessage = 'Profile endpoint not found. Server may be offline.'
      } else if (err.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.'
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`
      }
      
      setError(errorMessage)
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && alias.trim().length >= 3 && !isLoading) {
      handleContinue()
    }
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newPhotos = [...photos]
    const newPreviews = [...photoPreviews]

    for (let i = 0; i < files.length && newPhotos.length < maxPhotos; i++) {
      const file = files[i]

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select image files only')
        continue
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Each image must be smaller than 5MB')
        continue
      }

      newPhotos.push(file)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPhotoPreviews((prev) => [...prev, e.target?.result as string])
      }
      reader.readAsDataURL(file)
    }

    setPhotos(newPhotos)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index))
    setError(null)
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col px-5 py-8">
      {/* Progress */}
      <div className="mb-12 mt-8">
        <div className="h-1 bg-brand-dark-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-violet to-brand-gold transition-all duration-500"
            style={{ width: '50%' }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="space-y-3 text-center max-w-sm">
          <h1 className="text-4xl font-syne font-bold text-white">Create Your Profile</h1>
          <p className="text-white/60 font-dm-sans">
            Set your campus alias and let others know more about you
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="w-full max-w-sm p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <div className="w-full max-w-sm space-y-6">
          {/* Alias Input */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-brand-violet font-semibold">
              Your Campus Alias
            </label>
            <div className="input-field">
              <input
                type="text"
                placeholder="e.g., TechNinja, CoffeeAddict"
                value={alias}
                onChange={(e) => setAlias(e.target.value.slice(0, maxAliasLength))}
                onKeyPress={handleKeyPress}
                maxLength={maxAliasLength}
                disabled={isLoading}
                className="flex-1"
              />
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-white/40">
                {alias.length} / {maxAliasLength}
              </span>
              {alias.trim().length >= 3 && (
                <span className="text-brand-gold">✓ Ready</span>
              )}
            </div>
          </div>

          {/* Tagline Input */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-brand-violet font-semibold">
              Your Tagline (Optional)
            </label>
            <div className="input-field">
              <textarea
                placeholder="What's your vibe?"
                value={tagline}
                onChange={(e) => setTagline(e.target.value.slice(0, maxTaglineLength))}
                maxLength={maxTaglineLength}
                disabled={isLoading}
                rows={2}
                className="flex-1 resize-none"
              />
            </div>
            <div className="text-xs text-white/40">
              {tagline.length} / {maxTaglineLength}
            </div>
          </div>

          {/* Faculty Select */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-brand-violet font-semibold">
              Your Faculty
            </label>
            <select
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              disabled={isLoading}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-brand-violet focus:bg-white/10 transition-colors"
            >
              {faculties.map((f) => (
                <option key={f.value} value={f.value} className="bg-brand-dark">
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          {/* Year Range Select */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-brand-violet font-semibold">
              Your Year Range
            </label>
            <select
              value={yearRange}
              onChange={(e) => setYearRange(e.target.value)}
              disabled={isLoading}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-brand-violet focus:bg-white/10 transition-colors"
            >
              {yearRanges.map((y) => (
                <option key={y.value} value={y.value} className="bg-brand-dark">
                  {y.label}
                </option>
              ))}
            </select>
          </div>

          {/* Live Preview */}
          {alias && (
            <div className="w-full pt-6 border-t border-white/10 space-y-3 animate-fadeIn">
              <p className="text-xs text-white/40 uppercase tracking-widest">Preview</p>
              <div className="card p-4 space-y-3 bg-gradient-to-br from-brand-dark-tertiary to-brand-dark-secondary">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-violet to-brand-violet/50 flex items-center justify-center mx-auto">
                  <span className="text-white font-syne font-bold text-xl">
                    {alias.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-syne font-bold text-white">{alias}</h3>
                  {tagline && <p className="text-xs text-white/60 mt-1 italic">"{tagline}"</p>}
                  <p className="text-xs text-white/40 mt-2">
                    {faculties.find(f => f.value === faculty)?.label} • {yearRanges.find(y => y.value === yearRange)?.label}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Photo Upload */}
          <div className="space-y-2 pt-6 border-t border-white/10">
            <label className="text-xs uppercase tracking-widest text-brand-violet font-semibold">
              Add Photos ({photos.length}/{maxPhotos})
            </label>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoSelect}
              disabled={isLoading || photos.length >= maxPhotos}
              className="hidden"
            />
            
            {/* Photo Previews */}
            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="relative group rounded-lg overflow-hidden">
                    <img
                      src={preview}
                      alt={`Photo ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 bg-brand-rose/80 hover:bg-brand-rose rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || photos.length >= maxPhotos}
              className="w-full border-2 border-dashed border-brand-violet/50 rounded-lg py-4 text-center hover:border-brand-violet hover:bg-brand-violet/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-5 h-5 text-brand-violet" />
                <div className="text-sm">
                  <p className="text-white font-medium">Click to upload photos</p>
                  <p className="text-xs text-white/40">Max 2 photos, 5MB each</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={alias.trim().length < 3 || isLoading}
          className="btn btn-primary w-full max-w-sm transition-all motion-safe:transition-smooth mt-4"
        >
          {isLoading ? 'Saving...' : 'Continue'}
        </button>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-white/40">
        <p>Step 1 of 3</p>
      </div>
    </div>
  )
}

