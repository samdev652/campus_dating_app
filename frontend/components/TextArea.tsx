import React from 'react'

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  fullWidth?: boolean
}

const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, helperText, fullWidth = true, className = '', ...props }, ref) => (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && <label className="label">{label}</label>}
      <textarea
        ref={ref}
        className={`textarea ${className} ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
        {...props}
      />
      {error && <p className="error-text">{error}</p>}
      {helperText && <p className="help-text">{helperText}</p>}
    </div>
  )
)

TextArea.displayName = 'TextArea'

export { TextArea }
