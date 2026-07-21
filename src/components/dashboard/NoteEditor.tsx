/**
 * StudyMate AI — Note Editor
 *
 * Form for creating or editing a note with:
 * - Title input
 * - Plain text content area (supports Markdown syntax)
 * - Free-form tags (comma-separated)
 * - Cancel / Save buttons
 */

import { useState, useEffect, useRef } from 'react'
import { FiSave, FiX, FiTag } from 'react-icons/fi'

export interface NoteFormData {
  title: string
  content: string
  tags: string[]
}

interface NoteEditorProps {
  initialData?: NoteFormData
  onSave: (data: NoteFormData) => Promise<void>
  onCancel: () => void
  saving?: boolean
}

export default function NoteEditor({
  initialData,
  onSave,
  onCancel,
  saving = false,
}: NoteEditorProps) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [content, setContent] = useState(initialData?.content || '')
  const [tagsInput, setTagsInput] = useState(initialData?.tags?.join(', ') || '')
  const titleRef = useRef<HTMLInputElement>(null)

  const isEditing = !!initialData

  // Focus title on mount
  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  const parseTags = (input: string): string[] => {
    return [
      ...new Set(
        input
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t.length > 0)
      ),
    ]
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    await onSave({
      title: title.trim(),
      content: content.trim(),
      tags: parseTags(tagsInput),
    })
  }

  const isValid = title.trim().length > 0

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-heading font-bold">
          {isEditing ? 'Edit Note' : 'Create New Note'}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-foreground/60 hover:text-foreground hover:bg-muted border border-border transition-all duration-200 cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
          >
            <FiX size={16} />
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isValid || saving}
            className="px-5 py-2.5 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 transition-all duration-200 cursor-pointer disabled:opacity-40 inline-flex items-center gap-2"
          >
            {saving ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <FiSave size={16} />
                {isEditing ? 'Update Note' : 'Save Note'}
              </>
            )}
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border p-6 space-y-5">
        {/* Title */}
        <div>
          <label htmlFor="note-title" className="block text-sm font-medium text-foreground/70 mb-1.5">
            Title
          </label>
          <input
            ref={titleRef}
            id="note-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Biology Chapter 5: Cell Division"
            className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-foreground/30 text-base focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
            maxLength={200}
          />
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="note-tags" className="block text-sm font-medium text-foreground/70 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiTag size={14} />
              Tags
            </span>
          </label>
          <input
            id="note-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="biology, cell-division, chapter-5"
            className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-foreground/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
          />
          <p className="text-xs text-foreground/40 mt-1.5">
            Separate tags with commas (e.g. math, algebra, exam-prep)
          </p>
          {parseTags(tagsInput).length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {parseTags(tagsInput).map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div>
          <label htmlFor="note-content" className="block text-sm font-medium text-foreground/70 mb-1.5">
            Content
          </label>
          <textarea
            id="note-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your notes here... You can use Markdown syntax (e.g. **bold**, # headings, - lists)"
            className="w-full min-h-[300px] px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-foreground/30 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200 resize-y custom-scrollbar"
            rows={14}
          />
          <p className="text-xs text-foreground/40 mt-1.5">
            Supports{' '}
            <a
              href="https://www.markdownguide.org/cheat-sheet/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Markdown syntax
            </a>{' '}
            for rich formatting when viewed.
          </p>
        </div>
      </div>
    </form>
  )
}