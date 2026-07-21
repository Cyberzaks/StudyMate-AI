/**
 * StudyMate AI — Summary History Page
 *
 * Full-page view listing all previously generated AI summaries.
 * Supports:
 *   - View / scroll summaries
 *   - Delete individual summaries
 *   - Search by note title
 *   - Click to open summary detail
 *
 * Fetches data from the `summaries` Supabase table.
 */

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  FiFileText,
  FiSearch,
  FiTrash2,
  FiArrowLeft,
  FiClock,
  FiCpu,
} from 'react-icons/fi'
import ConfirmDialog from './ConfirmDialog'

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface SummaryRecord {
  id: string
  user_id: string
  note_id: string | null
  note_title: string
  content: string
  created_at: string | null
  updated_at: string | null
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function formatDate(iso: string | null): string {
  if (!iso) return ''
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

function extractPreview(content: string): string {
  // Strip Markdown and grab first ~120 chars
  const plain = content
    .replace(/[#*_`~\[\]]/g, '')
    .replace(/\n+/g, ' ')
    .trim()
  return plain.length > 120 ? plain.slice(0, 120) + '…' : plain
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export default function SummaryHistoryPage() {
  const { user } = useAuth()
  const [summaries, setSummaries] = useState<SummaryRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSummary, setSelectedSummary] = useState<SummaryRecord | null>(null)

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<SummaryRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  /** Fetch all summaries for current user */
  const fetchSummaries = useCallback(async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('summaries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setSummaries(data || [])
    } catch (err) {
      console.error('Failed to fetch summaries:', err)
      toast.error('Failed to load summaries')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    setLoading(true)
    fetchSummaries()
  }, [fetchSummaries])

  /** Delete a summary */
  const handleDelete = async () => {
    if (!user || !deleteTarget) return
    setDeleting(true)
    try {
      const { error } = await supabase
        .from('summaries')
        .delete()
        .eq('id', deleteTarget.id)
        .eq('user_id', user.id)

      if (error) throw error

      toast.success('Summary deleted')
      setSummaries((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      setDeleteTarget(null)
      if (selectedSummary?.id === deleteTarget.id) {
        setSelectedSummary(null)
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete summary')
    } finally {
      setDeleting(false)
    }
  }

  // Filter by search
  const filtered = searchQuery
    ? summaries.filter((s) =>
        s.note_title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : summaries

  // ── Detail view ──
  if (selectedSummary) {
    return (
      <div className="w-full">
        {/* Back & actions bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setSelectedSummary(null)}
            className="inline-flex items-center gap-1.5 text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
          >
            <FiArrowLeft size={16} />
            Back to history
          </button>

          <button
            onClick={() => setDeleteTarget(selectedSummary)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-destructive/70 hover:text-destructive hover:bg-destructive/10 border border-border transition-all duration-200 cursor-pointer"
          >
            <FiTrash2 size={15} />
            Delete
          </button>
        </div>

        {/* Summary card */}
        <div className="rounded-2xl bg-card border border-border overflow-hidden">
          <div className="px-6 pt-6 pb-4 border-b border-border">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiCpu size={16} className="text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-heading font-bold text-foreground">
                  {selectedSummary.note_title}
                </h1>
                <p className="text-xs text-foreground/40 mt-0.5 flex items-center gap-1.5">
                  <FiClock size={12} />
                  Summarized {formatDate(selectedSummary.created_at)}
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 py-6">
            <div className="prose-custom">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {selectedSummary.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>

        {/* Delete dialog */}
        <ConfirmDialog
          open={!!deleteTarget}
          title="Delete Summary"
          message={`Are you sure you want to delete the summary for "${deleteTarget?.note_title}"? This action cannot be undone.`}
          confirmLabel="Delete"
          variant="danger"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      </div>
    )
  }

  // ── List view ──
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold">AI Summary History</h1>
          <p className="text-sm text-foreground/60 mt-1">
            Browse all your previously generated AI summaries.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <FiSearch
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
        />
        <input
          type="text"
          placeholder="Search summaries by note title…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 transition-colors duration-200"
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSummary(s)}
              className="w-full text-left p-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-all duration-200 cursor-pointer group"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
                  <FiCpu size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <FiFileText size={13} className="text-foreground/40 flex-shrink-0" />
                    <p className="text-sm font-semibold text-foreground truncate">
                      {s.note_title}
                    </p>
                  </div>
                  <p className="text-xs text-foreground/50 line-clamp-2 leading-relaxed">
                    {extractPreview(s.content)}
                  </p>
                  <p className="text-xs text-foreground/30 mt-1.5 flex items-center gap-1.5">
                    <FiClock size={11} />
                    {formatDate(s.created_at)}
                  </p>
                </div>
                <div className="flex-shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <span
                    onClick={(e) => {
                      e.stopPropagation()
                      setDeleteTarget(s)
                    }}
                    className="p-2 rounded-lg text-foreground/30 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer inline-flex"
                    title="Delete"
                  >
                    <FiTrash2 size={15} />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : summaries.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl bg-card border border-border p-12 text-center flex flex-col items-center justify-center min-h-[320px]">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-5">
            <FiCpu size={28} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No summaries yet</h3>
          <p className="text-sm text-foreground/50 max-w-sm mx-auto leading-relaxed">
            Open a note and click "Summarize with AI" to generate your first structured summary.
            All summaries will appear here.
          </p>
        </div>
      ) : (
        /* No search results */
        <div className="rounded-xl bg-card border border-border p-12 text-center">
          <p className="text-sm text-foreground/50">
            No summaries match "{searchQuery}"
          </p>
        </div>
      )}

      {/* Delete dialog (list mode) */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Summary"
        message={`Are you sure you want to delete the summary for "${deleteTarget?.note_title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}