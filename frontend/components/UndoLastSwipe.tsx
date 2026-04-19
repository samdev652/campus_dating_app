'use client'

import { RotateCcw } from 'lucide-react'
import { Button } from './Button'

interface UndoLastSwipeProps {
  onUndo: () => void
  disabled: boolean
  label?: string
}

export function UndoLastSwipe({ onUndo, disabled, label = 'Undo' }: UndoLastSwipeProps) {
  return (
    <Button
      variant="secondary"
      onClick={onUndo}
      disabled={disabled}
      className="flex gap-2 items-center"
      title={disabled ? 'No more profiles to undo' : 'Undo your last swipe'}
    >
      <RotateCcw className="w-5 h-5" />
      {label}
    </Button>
  )
}
