'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, Plus, Trash2, Check } from 'lucide-react'
import { useToast } from '@/hooks/useToast'

interface ProfilePhoto {
  id: string
  url: string
  isThumbnail: boolean
  uploadedAt: Date
}

const DEMO_PHOTOS: ProfilePhoto[] = [
  { id: '1', url: '📸', isThumbnail: true, uploadedAt: new Date() },
  { id: '2', url: '🎨', isThumbnail: false, uploadedAt: new Date(Date.now() - 86400000) },
  { id: '3', url: '🌟', isThumbnail: false, uploadedAt: new Date(Date.now() - 172800000) },
]

export default function PhotoGalleryPage() {
  const [photos, setPhotos] = useState<ProfilePhoto[]>(DEMO_PHOTOS)
  const [thumbnailId, setThumbnailId] = useState<string>(DEMO_PHOTOS[0].id)
  const [isUploading, setIsUploading] = useState(false)
  const { success, info } = useToast()

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    if (photos.length >= 6) {
      info('Maximum 6 photos allowed')
      return
    }

    setIsUploading(true)
    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsUploading(false)

    success('Photo uploaded successfully! 📸')
  }

  const handleDeletePhoto = (photoId: string) => {
    if (photos.length <= 1) {
      info('You need at least one photo')
      return
    }

    setPhotos(photos.filter(p => p.id !== photoId))
    
    if (thumbnailId === photoId) {
      setThumbnailId(photos[0].id)
    }

    success('Photo deleted')
  }

  const handleSetThumbnail = (photoId: string) => {
    setThumbnailId(photoId)
    success('Profile picture updated! 🎉')
  }

  return (
    <div className="min-h-screen bg-[#0D0A14] flex flex-col safe-bottom">
      {/* Header */}
      <header className="safe-top px-5 py-4 border-b border-white/5 flex items-center justify-between bg-[#0D0A14]/95 sticky top-0 z-40">
        <Link href="/profile" className="touch-target">
          <ChevronLeft className="w-6 h-6 text-white" />
        </Link>
        <h1 className="text-xl font-syne font-bold text-white">Your Photos</h1>
        <label className="touch-target cursor-pointer">
          <Plus className="w-6 h-6 text-[#7B2FFF]" />
          <input
            type="file"
            accept="image/*"
            onChange={handleUploadPhoto}
            disabled={isUploading}
            className="hidden"
          />
        </label>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="px-5 py-6 space-y-6">
          {/* Upload Card */}
          <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center hover:border-white/40 transition-colors cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadPhoto}
              disabled={isUploading}
              className="hidden"
              id="photo-upload"
            />
            <label htmlFor="photo-upload" className="cursor-pointer block">
              <div className="text-4xl mb-3">📷</div>
              <p className="text-white font-semibold mb-1">Add more photos</p>
              <p className="text-white/60 text-sm">{6 - photos.length} slots remaining</p>
            </label>
          </div>

          {photos.length === 0 && (
            <div className="text-center py-12">
              <p className="text-white/60">No photos yet. Add your first photo!</p>
            </div>
          )}

          {/* Photos Grid */}
          <div className="space-y-4">
            <h2 className="font-syne font-semibold text-white">Your Photos ({photos.length}/6)</h2>
            <div className="grid grid-cols-2 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative group rounded-lg overflow-hidden aspect-square bg-white/5 border border-white/10"
                >
                  {/* Photo Emoji (placeholder) */}
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    {photo.url}
                  </div>

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                    {/* Thumbnail Badge */}
                    {thumbnailId === photo.id && (
                      <div className="absolute top-2 left-2 bg-[#7B2FFF] text-white px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Profile Pic
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      {thumbnailId !== photo.id && (
                        <button
                          onClick={() => handleSetThumbnail(photo.id)}
                          className="flex-1 px-3 py-2 bg-[#7B2FFF] text-white text-sm font-semibold rounded hover:bg-[#8A3FFF] transition-colors"
                        >
                          Set as Main
                        </button>
                      )}
                      {photos.length > 1 && (
                        <button
                          onClick={() => handleDeletePhoto(photo.id)}
                          className="px-3 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-white/70 text-center">
                      {photo.uploadedAt.toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-2">
            <p className="text-sm font-semibold text-white">📸 Photo Tips:</p>
            <ul className="text-xs text-white/70 space-y-1">
              <li>✓ Use clear, well-lit photos</li>
              <li>✓ No group photos as profile picture</li>
              <li>✓ Avoid gym mirror selfies</li>
              <li>✓ Show your genuine self</li>
              <li>✓ First photo should be a clear headshot</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}
