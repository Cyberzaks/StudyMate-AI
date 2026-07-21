/**
 * StudyMate AI — Reusable Empty State
 *
 * Beautiful empty state for sections with no data yet.
 * Shows an icon, title, description, and optional action button.
 */

import { FiArrowRight } from 'react-icons/fi'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-xl bg-card border border-border p-12 text-center flex flex-col items-center justify-center min-h-[320px]">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 shadow-sm">
        <img src="/logo.png" alt="StudyMate AI logo" className="h-8 w-8 object-contain" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-foreground/50 max-w-sm mx-auto mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 cursor-pointer group"
        >
          <span>{actionLabel}</span>
          <FiArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform duration-200" />
        </button>
      )}
    </div>
  )
}