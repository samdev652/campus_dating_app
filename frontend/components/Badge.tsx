import React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ children, variant = 'primary', className = '', ...props }, ref) => (
    <div
      ref={ref}
      className={`badge badge-${variant} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
)

Badge.displayName = 'Badge'

export { Badge }
