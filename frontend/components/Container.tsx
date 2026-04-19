import React from 'react'

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
}

const maxWidthMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
}

const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ children, maxWidth = 'lg', className = '', ...props }, ref) => (
    <div
      ref={ref}
      className={`w-full px-4 sm:px-6 lg:px-8 mx-auto ${maxWidthMap[maxWidth]} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
)

Container.displayName = 'Container'

export { Container }
