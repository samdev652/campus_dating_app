'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { Upload, X, Check } from 'lucide-react'

interface PhotoFile {
  id: string
  file: File
  preview: string
  uploading?: boolean
  error?: string
}

export default function PhotoUploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [photos, setPhotos] = useState<PhotoFile[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const minPhotos = 1
  const maxPhotos = 5
  const maxFileSize = 5 * 1024 * 1024 // 5MB

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files) return

    const newPhotos: PhotoFile[] = []
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      // Validation
      if (!file.type.startsWith('image/')) {
        setError('Please upload image files only')
        continue
      }
      
      if (file.size > maxFileSize) {
        setError('Image must be smaller than 5MB')
        continue
      }
      
      if (photos.length + newPhotos.length >= maxPhotos) {
        setError(`Maximum ${maxPhotos} photos allowed`)
        break
      }
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        newPhotos.push({
          id: `${Date.now()}-${Math.random()}`,
          file,
          preview: e.target?.result as string,
        })
        
        setPhotos(prev => [...prev, ...newPhotos.slice()])
      }
      reader.readAsDataURL(file)
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id))
    setError(null)
  }

  const handleContinue = async () => {
    if (photos.length < minPhotos) {
      setError(`Please upload at least ${minPhotos} photo`)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Upload photos one by one
      for (const photo of photos) {
        const formData = new FormData()
        formData.append('photo', photo.file)

        // TODO: Create API endpoint for photo upload
        // await apiClient.uploadProfilePhoto(formData)
      }

      // For now, just continue - photos can be uploaded later
      router.replace('/onboarding/alias')
    } catch (err: any) {
      console.error('Photo upload failed:', err)
      setError('Failed to upload photos. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col px-5 py-8">
      {/* Progress Bar */}
      <div className="mb-8 mt-8">
        <div className="h-1 bg-brand-dark-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-violet to-brand-gold transition-all duration-500"
            style={{ width: '20%' }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="space-y-3 text-center max-w-sm">
          <h1 className="text-4xl font-syne font-bold text-white">Show Yourself Off</h1>
          <p className="text-white/60 font-dm-sans">
            Upload quality photos to get better matches. Min {minPhotos}, up to {maxPhotos} photos.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="w-full max-w-sm p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Photo Grid */}
        <div className="w-full max-w-sm">
          <div className="grid grid-cols-2 gap-4">
            {/* Upload Button */}
            {photos.length < maxPhotos && (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="aspect-square rounded-lg border-2 border-dashed border-white/30 hover:border-brand-violet hover:bg-white/5 transition-colors flex items-center justify-center flex-col gap-2 group"
              >
                <Upload className="w-6 h-6 text-white/40 group-hover:text-brand-violet transition-colors" />
                <span className="text-xs text-white/40 group-hover:text-white/60 transition-colors text-center px-2">
                  Add photo
                </span>
              </button>
            )}

            {/* Photo Previews */}
            {photos.map((photo, index) => (
              <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden group">
                <img
                  src={photo.preview}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                
                {/* Number Badge */}
                <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-brand-violet flex items-center justify-center text-xs font-bold text-white">
                  {index + 1}
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removePhoto(photo.id)}
                  disabled={isLoading}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-red-500/80 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100"
                >
                  <X className="w-4 h-4 text-white" />
                </button>

                {/* Uploading Indicator */}
                {photo.uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-violet" />
                  </div>
                )}

                {/* Error State */}
                {photo.error && (
                  <div className="absolute inset-0 bg-red-500/50 flex items-center justify-center">
                    <span className="text-xs text-white text-center px-2">{photo.error}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Upload Input (Hidden) */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            disabled={isLoading || photos.length >= maxPhotos}
            className="hidden"
          />
        </div>

        {/* Photo Counter */}
        <div className="text-center">
          <p className="text-sm text-white/60">
            {photos.length} of {maxPhotos} photos
          </p>
          {photos.length >= minPhotos && (
            <p className="text-xs text-brand-gold mt-1">✓ Ready to continue</p>
          )}
        </div>

        {/* Tips */}
        <div className="w-full max-w-sm p-4 bg-brand-violet/10 border border-brand-violet/30 rounded-lg space-y-2">
          <p className="text-xs font-semibold text-brand-violet uppercase">Tips for great photos:</p>
          <ul className="text-xs text-white/60 space-y-1 ml-4">
            <li>✓ Use clear, recent photos</li>
            <li>✓ Show your real face</li>
            <li>✓ Good lighting and quality</li>
            <li>✓ Mix it up - full body, closeups, etc</li>
          </ul>
        </div>

        {/* Continue Button */}
        <button
          onClick={handleContinue}
          disabled={photos.length < minPhotos || isLoading}
          className="btn btn-primary w-full max-w-sm transition-all motion-safe:transition-smooth flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white" />
              Uploading...
            </>
          ) : (
            <>
              {photos.length >= minPhotos && <Check className="w-4 h-4" />}
              Continue
            </>
          )}
        </button>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-white/40">
        <p>Step 3 of 7</p>
      </div>
    </div>
  )
}
