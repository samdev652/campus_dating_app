import React from 'react'
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  dismissible?: boolean
  onDismiss?: () => void
  children: React.ReactNode
}

const alertConfig = {
  info: {
    icon: Info,
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-800 dark:text-blue-300',
    title: 'text-blue-900 dark:text-blue-200',
  },
  success: {
    icon: CheckCircle,
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
    text: 'text-green-800 dark:text-green-300',
    title: 'text-green-900 dark:text-green-200',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    border: 'border-yellow-200 dark:border-yellow-800',
    text: 'text-yellow-800 dark:text-yellow-300',
    title: 'text-yellow-900 dark:text-yellow-200',
  },
  error: {
    icon: AlertCircle,
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-800 dark:text-red-300',
    title: 'text-red-900 dark:text-red-200',
  },
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ type = 'info', title, dismissible = false, onDismiss, children, className = '', ...props }, ref) => {
    const config = alertConfig[type]
    const Icon = config.icon

    return (
      <div
        ref={ref}
        className={`rounded-lg border ${config.bg} ${config.border} p-4 flex gap-3 ${className}`}
        {...props}
      >
        <Icon className={`w-5 h-5 flex-shrink-0 ${config.text} mt-0.5`} />
        <div className="flex-1 min-w-0">
          {title && <div className={`font-semibold ${config.title}`}>{title}</div>}
          <div className={config.text}>{children}</div>
        </div>
        {dismissible && (
          <button
            onClick={onDismiss}
            className={`flex-shrink-0 ${config.text} hover:opacity-70 transition-opacity`}
            aria-label="Dismiss"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    )
  }
)

Alert.displayName = 'Alert'

export { Alert }
