'use client'

interface CardStackPreviewProps {
  profiles: Array<{
    name: string
    initials: string
  }>
  count: number
}

export function CardStackPreview({ profiles, count }: CardStackPreviewProps) {
  return (
    <div className="relative w-full h-full">
      {/* Stack layers - show next 2 profiles behind */}
      {[2, 1].map((index, idx) => (
        <div
          key={idx}
          className="absolute inset-0 rounded-3xl shadow-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 transition-transform"
          style={{
            transform: `translate(${index * 8}px, ${index * 8}px) scale(${1 - index * 0.02})`,
            zIndex: 30 - index,
          }}
        >
          {profiles[index] && (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900 dark:to-secondary-900">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-xl mx-auto mb-2">
                  {profiles[index].initials}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Next: {profiles[index].name}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
