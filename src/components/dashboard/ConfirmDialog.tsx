/**
 * StudyMate AI — Confirm Dialog
 *
 * A reusable modal for confirming destructive or important actions.
 * Uses a portal overlay with backdrop blur and smooth transitions.
 */

import { useEffect, useRef } from 'react'
import { FiX } from 'react-icons/fi'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'warning' | 'default'
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
  loading = false,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  // Close on Escape key
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onCancel])

  // Focus trap
  useEffect(() => {
    if (open) {
      dialogRef.current?.focus()
    }
  }, [open])

  if (!open) return null

  const confirmColors = {
    danger: 'bg-destructive text-white hover:opacity-90',
    warning: 'bg-amber-500 text-white hover:opacity-90',
    default: 'bg-primary text-white hover:opacity-90',
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Dialog */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl p-6 animate-scale-in"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h2
            id="confirm-dialog-title"
            className="text-lg font-heading font-bold text-foreground"
          >
            {title}
          </h2>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-foreground/40 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
            aria-label="Close dialog"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Body */}
        <p className="text-sm text-foreground/60 leading-relaxed mb-6">
          {message}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 inline-flex items-center gap-2 ${confirmColors[variant]}`}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
