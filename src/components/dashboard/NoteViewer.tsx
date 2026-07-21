/**
 * StudyMate AI — Note Viewer
 *
 * Displays a note with Markdown-rendered content.
 * Shows title, tags, metadata (created/updated dates),
 * and provides edit/delete/back/summarize actions.
 *
 * Can render in full-width or split-view (left side) mode.
 */

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'
import { FiEdit3, FiTrash2, FiArrowLeft, FiClock, FiCalendar, FiCpu, FiZap } from 'react-icons/fi'
import type { Note } from './NotesList'

interface NoteViewerProps {
  note: Note
  onEdit: () => void
  onDelete: () => void
  onBack: () => void
  /** Called when user clicks "Summarize with AI" */
  onSummarize?: () => void
  /** Whether a summary is currently being generated */
  isSummarizing?: boolean
  /** Called when user clicks "Generate Quiz" */
  onGenerateQuiz?: () => void
  /** Whether quiz generation is in progress */
  isGeneratingQuiz?: boolean
  /** If true, render in a narrower layout (left side of split-screen) */
  isSplitView?: boolean
}

/** Format an ISO date string into a human-readable relative-ish form */
function formatDate(iso: string | null): string {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60))

  if (diffHrs < 1) return 'Just now'
  if (diffHrs < 24) return `${diffHrs}h ago`
  if (diffHrs < 48) return 'Yesterday'
  if (diffHrs < 168) return `${Math.floor(diffHrs / 24)}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  })
}

/** Custom renderers for Markdown — styled to match the dark theme */
const markdownComponents: Components = {
  h1: ({ children, ...props }) => (
    <h1 className="text-2xl font-heading font-bold mt-8 mb-4 text-foreground first:mt-0" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2 className="text-xl font-heading font-semibold mt-6 mb-3 text-foreground" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="text-lg font-heading font-semibold mt-5 mb-2 text-foreground" {...props}>
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p className="text-sm text-foreground/80 leading-relaxed mb-4" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul className="list-disc list-outside ml-5 mb-4 space-y-1 text-sm text-foreground/80" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="list-decimal list-outside ml-5 mb-4 space-y-1 text-sm text-foreground/80" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="text-sm text-foreground/80" {...props}>
      {children}
    </li>
  ),
  strong: ({ children, ...props }) => (
    <strong className="font-bold text-foreground" {...props}>
      {children}
    </strong>
  ),
  em: ({ children, ...props }) => (
    <em className="italic text-foreground" {...props}>
      {children}
    </em>
  ),
  code: ({ children, className, ...props }) => {
    const isInline = !className
    if (isInline) {
      return (
        <code
          className="px-1.5 py-0.5 rounded bg-muted text-sm font-mono text-primary"
          {...props}
        >
          {children}
        </code>
      )
    }
    return (
      <pre className="overflow-x-auto rounded-lg bg-background border border-border p-4 mb-4 custom-scrollbar">
        <code className={`text-sm font-mono text-foreground/80 ${className || ''}`} {...props}>
          {children}
        </code>
      </pre>
    )
  },
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="border-l-4 border-primary/30 pl-4 py-1 mb-4 italic text-foreground/60 bg-primary/5 rounded-r-lg"
      {...props}
    >
      {children}
    </blockquote>
  ),
  a: ({ children, href, ...props }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary hover:underline"
      {...props}
    >
      {children}
    </a>
  ),
  hr: () => <hr className="border-border my-6" />,
  table: ({ children, ...props }) => (
    <div className="overflow-x-auto mb-4">
      <table className="w-full text-sm border-collapse" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }) => (
    <th className="border border-border bg-muted px-3 py-2 text-left font-semibold text-foreground" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td className="border border-border px-3 py-2 text-foreground/80" {...props}>
      {children}
    </td>
  ),
}

export default function NoteViewer({
  note,
  onEdit,
  onDelete,
  onBack,
  onSummarize,
  isSummarizing,
  onGenerateQuiz,
  isGeneratingQuiz,
  isSplitView,
}: NoteViewerProps) {
  const isUpdated = note.updated_at && note.created_at && note.updated_at !== note.created_at

  return (
    <div className={isSplitView ? '' : 'w-full'}>
      {/* Top bar */}
      <div className={`flex items-center justify-between mb-6 ${isSplitView ? 'flex-wrap gap-2' : ''}`}>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
        >
          <FiArrowLeft size={16} />
          {isSplitView ? 'Back' : 'Back to notes'}
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Generate Quiz button */}
          {onGenerateQuiz && !isSplitView && (
            <button
              onClick={onGenerateQuiz}
              disabled={isGeneratingQuiz}
              className="px-3 py-2 rounded-lg text-sm font-medium bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiZap size={15} className={isGeneratingQuiz ? 'animate-pulse' : ''} />
              {isGeneratingQuiz ? 'Generating…' : 'Generate Quiz'}
            </button>
          )}

          {/* Summarize with AI button */}
          {onSummarize && !isSplitView && (
            <button
              onClick={onSummarize}
              disabled={isSummarizing}
              className="px-3 py-2 rounded-lg text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiCpu size={15} className={isSummarizing ? 'animate-spin' : ''} />
              {isSummarizing ? 'Summarizing…' : 'Summarize with AI'}
            </button>
          )}

          <button
            onClick={onEdit}
            className="px-3 py-2 rounded-lg text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5"
          >
            <FiEdit3 size={15} />
            Edit
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-2 rounded-lg text-sm font-medium text-destructive/70 hover:text-destructive hover:bg-destructive/10 border border-border transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5"
          >
            <FiTrash2 size={15} />
            Delete
          </button>
        </div>
      </div>

      {/* Note content card */}
      <article className="rounded-2xl bg-card border border-border overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border">
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground mb-3">
            {note.title}
          </h1>

          {/* Tags */}
          {note.tags && note.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {note.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/40">
            <span className="inline-flex items-center gap-1.5">
              <FiCalendar size={13} />
              Created {formatDate(note.created_at)}
            </span>
            {isUpdated && (
              <span className="inline-flex items-center gap-1.5">
                <FiClock size={13} />
                Updated {formatDate(note.updated_at)}
              </span>
            )}
          </div>
        </div>

        {/* Content with Markdown rendering */}
        <div className="px-6 py-6">
          {note.content ? (
            <div className="prose-custom">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {note.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm text-foreground/40 italic">No content</p>
          )}
        </div>
      </article>
    </div>
  )
}
