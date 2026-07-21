/**
 * StudyMate AI — Summary Panel
 *
 * Displays an AI-generated summary with Markdown rendering.
 * Provides action buttons for: Copy, Download, Save, Regenerate.
 * Shows a loading animation during generation with a progress indicator.
 *
 * This is the right panel in the split-screen note → summary layout.
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import toast from 'react-hot-toast'
import {
  FiCopy,
  FiDownload,
  FiSave,
  FiRefreshCw,
  FiX,
  FiCheck,
} from 'react-icons/fi'
import type { Components } from 'react-markdown'

// ─────────────────────────────────────────────────────────────
// Styled Markdown components matching the NoteViewer theme
// ─────────────────────────────────────────────────────────────

const markdownComponents: Components = {
  h1: ({ children, ...props }) => (
    <h1 className="text-xl font-heading font-bold mt-6 mb-3 text-foreground first:mt-0" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2 className="text-lg font-heading font-semibold mt-5 mb-2 text-primary" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="text-base font-heading font-semibold mt-4 mb-2 text-foreground" {...props}>
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p className="text-sm text-foreground/80 leading-relaxed mb-3" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul className="list-disc list-outside ml-4 mb-3 space-y-1 text-sm text-foreground/80" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="list-decimal list-outside ml-4 mb-3 space-y-1 text-sm text-foreground/80" {...props}>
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
  hr: () => <hr className="border-border my-4" />,
  code: ({ children, className, ...props }) => {
    const isInline = !className
    if (isInline) {
      return (
        <code className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-xs font-mono" {...props}>
          {children}
        </code>
      )
    }
    return (
      <pre className="overflow-x-auto rounded-lg bg-background border border-border p-3 mb-3">
        <code className="text-xs font-mono text-foreground/80" {...props}>
          {children}
        </code>
      </pre>
    )
  },
  blockquote: ({ children, ...props }) => (
    <blockquote className="border-l-3 border-primary/30 pl-3 py-1 mb-3 italic text-foreground/60 text-sm" {...props}>
      {children}
    </blockquote>
  ),
}

// ─────────────────────────────────────────────────────────────
// Loading animation component
// ─────────────────────────────────────────────────────────────

const STEPS = [
  'Reading your note…',
  'Analyzing key concepts…',
  'Identifying important points…',
  'Structuring summary…',
  'Finalizing output…',
]

function LoadingAnimation() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length - 1) {
          clearInterval(interval)
          return s
        }
        return s + 1
      })
    }, 800)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 min-h-[400px]">
      {/* Animated brain/pulse graphic */}
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 to-accent/20 animate-pulse flex items-center justify-center">
          <div className="w-12 h-12 rounded-xl bg-primary/40 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
        {/* Orbiting dots */}
        <div className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-primary/60 animate-ping" />
        <div
          className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-accent/60 animate-ping"
          style={{ animationDelay: '0.3s' }}
        />
      </div>

      {/* Progress indicator */}
      <div className="w-full max-w-xs mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-foreground/60 font-medium">Generating summary</span>
          <span className="text-xs text-foreground/40">
            {Math.min(Math.round(((step + 1) / STEPS.length) * 100), 100)}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
            style={{ width: `${Math.min(((step + 1) / STEPS.length) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Status text */}
      <p className="text-sm text-foreground/60 animate-pulse">{STEPS[step]}</p>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────

interface SummaryPanelProps {
  /** The note title the summary is based on */
  noteTitle: string
  /** The generated Markdown summary (empty when loading) */
  summary: string
  /** Whether the AI is currently generating */
  isLoading: boolean
  /** Called when user clicks Regenerate */
  onRegenerate: () => void
  /** Called when user clicks Save */
  onSave: () => void
  /** Called when user clicks close the panel */
  onClose?: () => void
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export default function SummaryPanel({
  noteTitle,
  summary,
  isLoading,
  onRegenerate,
  onSave,
  onClose,
}: SummaryPanelProps) {
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)

  /** Copy summary Markdown to clipboard */
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      toast.success('Summary copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }, [summary])

  /** Download summary as a Markdown file */
  const handleDownload = useCallback(() => {
    try {
      const blob = new Blob([summary], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${noteTitle.replace(/[^a-zA-Z0-9]/g, '_')}_AI_Summary.md`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Summary downloaded as Markdown')
    } catch {
      toast.error('Failed to download')
    }
  }, [summary, noteTitle])

  /** Save to database (calls parent handler) */
  const handleSave = useCallback(() => {
    onSave()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [onSave])

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
        <div>
          <h3 className="text-sm font-heading font-semibold text-foreground">AI Summary</h3>
          <p className="text-xs text-foreground/40 mt-0.5">
            Generated by StudyMate AI
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-foreground/40 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
              title="Close"
              aria-label="Close summary panel"
            >
              <FiX size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {isLoading && <LoadingAnimation />}

      {/* Summary content + actions */}
      {!isLoading && summary && (
        <>
          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-5 py-4 custom-scrollbar">
            <div className="prose-custom">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {summary}
              </ReactMarkdown>
            </div>
          </div>

          {/* Action bar */}
          <div className="flex items-center gap-2 px-5 py-3 border-t border-border flex-shrink-0 bg-card/50">
            {/* Copy */}
            <button
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                copied
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-foreground/60 hover:text-foreground hover:bg-muted'
              }`}
              title="Copy summary"
            >
              {copied ? <FiCheck size={14} /> : <FiCopy size={14} />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>

            {/* Download */}
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-foreground/60 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
              title="Download as Markdown"
            >
              <FiDownload size={14} />
              <span className="hidden sm:inline">Download</span>
            </button>

            {/* Save */}
            <button
              onClick={handleSave}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
                saved
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-foreground/60 hover:text-foreground hover:bg-muted'
              }`}
              title="Save to history"
            >
              {saved ? <FiCheck size={14} /> : <FiSave size={14} />}
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Regenerate */}
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              title="Regenerate summary"
            >
              <FiRefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              <span>Regenerate</span>
            </button>
          </div>
        </>
      )}

      {/* Empty / idle state */}
      {!isLoading && !summary && (
        <div className="flex-1 flex items-center justify-center text-sm text-foreground/40 px-6 py-16">
          Click &ldquo;Summarize with AI&rdquo; to generate a structured summary of this note.
        </div>
      )}
    </div>
  )
}