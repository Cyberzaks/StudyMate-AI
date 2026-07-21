/**
 * StudyMate AI — Notes List
 *
 * Displays notes as a responsive card grid with:
 * - Search bar to filter by title/content
 * - Tag filter chips
 * - Sort options (newest, oldest, alphabetical)
 * - Each card shows title, preview, tags, and date
 */

import { useState, useMemo } from 'react'
import {
  FiFileText,
  FiSearch,
  FiPlus,
  FiClock,
  FiArrowUp,
  FiArrowDown,
  FiTag,
} from 'react-icons/fi'
import type { Database } from '../../types/database'

export type Note = Database['public']['Tables']['notes']['Row']

interface NotesListProps {
  notes: Note[]
  loading: boolean
  onCreate: () => void
  onSelect: (note: Note) => void
}

type SortKey = 'newest' | 'oldest' | 'alpha'

export default function NotesList({ notes, loading, onCreate, onSelect }: NotesListProps) {
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('newest')

  // Collect all unique tags across notes
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    notes.forEach((n) => n.tags?.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet).sort()
  }, [notes])

  // Filter and sort
  const filteredNotes = useMemo(() => {
    const query = search.toLowerCase().trim()
    let result = notes.filter((n) => {
      // Search filter
      if (query) {
        const inTitle = n.title.toLowerCase().includes(query)
        const inContent = (n.content || '').toLowerCase().includes(query)
        if (!inTitle && !inContent) return false
      }
      // Tag filter
      if (activeTag && (!n.tags || !n.tags.includes(activeTag))) {
        return false
      }
      return true
    })

    // Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        case 'oldest':
          return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
        case 'alpha':
          return a.title.localeCompare(b.title)
        default:
          return 0
      }
    })

    return result
  }, [notes, search, activeTag, sortBy])

  /** Truncate content for card preview */
  const getPreview = (content: string | null, maxLen = 120): string => {
    if (!content) return 'No content'
    const stripped = content.replace(/[#*`\[\]()>|~_\-]/g, '')
    if (stripped.length <= maxLen) return stripped
    return stripped.slice(0, maxLen).trim() + '…'
  }

  /** Relative date label */
  const dateLabel = (iso: string | null): string => {
    if (!iso) return ''
    const date = new Date(iso)
    const now = new Date()
    const diffHrs = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    if (diffHrs < 1) return 'Just now'
    if (diffHrs < 24) return `${diffHrs}h ago`
    if (diffHrs < 48) return 'Yesterday'
    if (diffHrs < 168) return `${Math.floor(diffHrs / 24)}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  if (loading) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <span className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-foreground/50">Loading notes…</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold">My Notes</h1>
          <p className="text-foreground/60 mt-1 text-sm">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} total
          </p>
        </div>
        <button
          onClick={onCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 cursor-pointer shadow-sm"
        >
          <FiPlus size={16} />
          New Note
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <FiSearch
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by title or content…"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border text-foreground placeholder:text-foreground/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-foreground/40 flex-shrink-0">Sort:</span>
          <div className="flex rounded-lg border border-border overflow-hidden">
            {(['newest', 'oldest', 'alpha'] as SortKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={`px-3 py-2 text-xs font-medium transition-all duration-200 cursor-pointer inline-flex items-center gap-1 ${
                  sortBy === key
                    ? 'bg-primary/15 text-primary'
                    : 'bg-card text-foreground/50 hover:text-foreground hover:bg-muted'
                }`}
              >
                {key === 'newest' && <FiArrowDown size={12} />}
                {key === 'oldest' && <FiArrowUp size={12} />}
                {key === 'alpha' && 'A–Z'}
                {key === 'newest' && 'Newest'}
                {key === 'oldest' && 'Oldest'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tag filter chips */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <FiTag size={13} className="text-foreground/30 mr-0.5" />
          <button
            onClick={() => setActiveTag(null)}
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
              activeTag === null
                ? 'bg-primary/15 text-primary'
                : 'bg-muted text-foreground/50 hover:text-foreground'
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                activeTag === tag
                  ? 'bg-primary/15 text-primary'
                  : 'bg-muted text-foreground/50 hover:text-foreground'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Notes grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <button
              key={note.id}
              onClick={() => onSelect(note)}
              className="text-left group rounded-xl bg-card border border-border p-5 hover:border-primary/30 hover:shadow-sm hover:shadow-primary/5 transition-all duration-300 cursor-pointer flex flex-col"
            >
              {/* Icon */}
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 group-hover:scale-105 transition-all duration-300">
                <FiFileText size={16} className="text-primary" />
              </div>

              {/* Title */}
              <h3 className="font-semibold text-sm text-foreground mb-1.5 line-clamp-2 group-hover:text-primary transition-colors duration-200">
                {note.title}
              </h3>

              {/* Preview */}
              <p className="text-xs text-foreground/50 leading-relaxed mb-3 line-clamp-2 flex-1">
                {getPreview(note.content)}
              </p>

              {/* Tags and date */}
              <div className="flex items-center justify-between gap-2 mt-auto">
                {note.tags && note.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1 min-w-0">
                    {note.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded bg-primary/8 text-primary/70 text-[10px] font-medium truncate max-w-[80px]"
                      >
                        {tag}
                      </span>
                    ))}
                    {note.tags.length > 2 && (
                      <span className="text-[10px] text-foreground/30">+{note.tags.length - 2}</span>
                    )}
                  </div>
                ) : (
                  <span />
                )}
                <span className="text-[10px] text-foreground/30 flex items-center gap-1 flex-shrink-0">
                  <FiClock size={10} />
                  {dateLabel(note.created_at)}
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* Empty state */
        <div className="rounded-xl bg-card border border-border p-12 text-center flex flex-col items-center justify-center min-h-[280px]">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <FiFileText size={28} className="text-primary" />
          </div>
          {search || activeTag ? (
            <>
              <h3 className="text-lg font-semibold mb-2">No matching notes</h3>
              <p className="text-sm text-foreground/50 max-w-sm mx-auto">
                Try adjusting your search or filter to find what you&apos;re looking for.
              </p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
              <p className="text-sm text-foreground/50 max-w-sm mx-auto mb-6">
                Create your first note to get started with AI-powered studying.
              </p>
              <button
                onClick={onCreate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 cursor-pointer"
              >
                <FiPlus size={16} />
                Create Note
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}