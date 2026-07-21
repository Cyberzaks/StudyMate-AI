/**
 * StudyMate AI — Note Selector for Chat
 *
 * Dropdown to select a study note for AI context.
 * Shows the current note if one is selected.
 */

import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import {
  FiBookOpen,
  FiChevronDown,
  FiFileText,
  FiCheck,
  FiSearch,
} from 'react-icons/fi'
import type { Note } from '../../types/database'

interface NoteSelectorProps {
  selectedNote: Note | null
  onSelect: (note: Note | null) => void
  disabled?: boolean
}

export default function NoteSelector({
  selectedNote,
  onSelect,
  disabled = false,
}: NoteSelectorProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch user's notes when dropdown opens
  useEffect(() => {
    if (open && user) {
      setLoading(true)
      supabase
        .from('notes')
        .select('id, title, content')
        .eq('user_id', user.id)
        .eq('is_archived', false)
        .order('updated_at', { ascending: false })
        .limit(50)
        .then(({ data, error }) => {
          if (!error && data) setNotes(data)
          setLoading(false)
        })
    }
  }, [open, user])

  const filtered = searchQuery
    ? notes.filter((n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : notes

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm transition-all duration-200 cursor-pointer ${
          selectedNote
            ? 'bg-primary/10 text-primary border border-primary/20'
            : 'bg-card text-foreground/60 border border-border hover:border-primary/30 hover:text-foreground'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <FiBookOpen size={15} />
        <span className="max-w-[180px] truncate">
          {selectedNote ? selectedNote.title : 'Select a note'}
        </span>
        <FiChevronDown
          size={14}
          className={`ml-auto transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 mt-1 w-80 bg-card border border-border rounded-xl shadow-xl shadow-black/20 z-50 overflow-hidden animate-scale-in origin-top-left">
          {/* Search */}
          <div className="relative px-3 pt-3 pb-2">
            <FiSearch
              size={14}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes…"
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/40 transition-colors duration-200"
              autoFocus
            />
          </div>

          {/* Notes list */}
          <div className="max-h-64 overflow-y-auto custom-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length > 0 ? (
              filtered.map((note) => (
                <button
                  key={note.id}
                  onClick={() => {
                    onSelect(note)
                    setOpen(false)
                    setSearchQuery('')
                  }}
                  className={`w-full text-left flex items-center gap-3 px-4 py-3 text-sm transition-colors duration-150 cursor-pointer hover:bg-muted ${
                    selectedNote?.id === note.id ? 'bg-primary/5' : ''
                  }`}
                >
                  <FiFileText
                    size={14}
                    className={`flex-shrink-0 ${
                      selectedNote?.id === note.id
                        ? 'text-primary'
                        : 'text-foreground/40'
                    }`}
                  />
                  <span className="flex-1 truncate text-foreground">
                    {note.title}
                  </span>
                  {selectedNote?.id === note.id && (
                    <FiCheck size={14} className="text-primary flex-shrink-0" />
                  )}
                </button>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-sm text-foreground/40">
                {searchQuery
                  ? 'No notes match your search'
                  : 'No notes yet. Create one first!'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}