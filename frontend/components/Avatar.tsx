import React from 'react'

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  initials?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}

const sizeMap = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-2xl',
}

const Avatar = React.forwardRef<HTMLImageElement, AvatarProps>(
  ({ initials, size = 'md', src, alt, className = '', ...props }, ref) => {
    if (src) {
      return (
        <img
          ref={ref}
          src={src}
          alt={alt || 'Avatar'}
          className={`${sizeMap[size]} rounded-full object-cover ${className}`}
          {...props}
        />
      )
    }

    return (
      <div
        className={`${sizeMap[size]} rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold ${className}`}
      >
        {initials}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

export { Avatar }
