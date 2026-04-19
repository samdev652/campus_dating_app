import React from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  fullWidth?: boolean
  icon?: React.ReactNode
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, fullWidth = true, icon, className = '', ...props }, ref) => (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && <label className="label">{label}</label>}
      <div className={icon ? 'relative' : ''}>
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>}
        <input
          ref={ref}
          className={`input ${icon ? 'pl-10' : ''} ${className} ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
          {...props}
        />
      </div>
      {error && <p className="error-text">{error}</p>}
      {helperText && <p className="help-text">{helperText}</p>}
    </div>
  )
)

Input.displayName = 'Input'

export { Input }
