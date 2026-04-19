'use client'

import { X } from 'lucide-react'
import type { Toast as IToast } from '@/hooks/useToast'

interface ToastProps {
  toast: IToast
  onRemove: (id: string) => void
}

export function Toast({ toast, onRemove }: ToastProps) {
  return (
    <div className={`toast ${toast.type}`}>
      <span className="flex-1">{toast.message}</span>
      <button
        onClick={() => onRemove(toast.id)}
        className="ml-2 text-current hover:opacity-70 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: IToast[]
  onRemove: (id: string) => void
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  )
}
