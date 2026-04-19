import React from 'react'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  compact?: boolean
  elevated?: boolean
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', compact = false, elevated = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={`
        ${elevated ? 'card-elevated' : 'card'}
        ${compact ? 'card-compact' : 'card-normal'}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
)

Card.displayName = 'Card'

export { Card }
