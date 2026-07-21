/**
 * StudyMate AI — Premium AI Study Chat (Redesigned)
 *
 * Full-featured AI chat interface inspired by ChatGPT/Claude with:
 *  - Compact header with AI avatar + study context
 *  - Collapsible conversation history sidebar (with rename & delete)
 *  - Beautiful welcome screen with suggestion cards
 *  - Premium message bubbles with streaming, copy, regenerate, like/dislike
 *  - Note context bar above input
 *  - ChatGPT-style input with character counter
 *  - Responsive: desktop, tablet, mobile
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { generateChatResponse } from '../../services/aiService'
import toast from 'react-hot-toast'
import ChatMessage from '../chat/ChatMessage'
import ChatInput from '../chat/ChatInput'
import NoteSelector from '../chat/NoteSelector'
import SuggestedQuestions from '../chat/SuggestedQuestions'
import ConfirmDialog from './ConfirmDialog'
import type { Note } from '../../types/database'
import type { ChatSession } from '../../types/database'
import {
  FiMessageSquare,
  FiMessageCircle,
  FiTrash2,
  FiPlus,
  FiX,
  FiMenu,
  FiClock,
  FiEdit2,
  FiCpu,
  FiFileText,
} from 'react-icons/fi'

// ── Types ──

type MessageRole = 'user' | 'assistant'

interface DisplayMessage {
  id: string
  role: MessageRole
  content: string
  created_at: string | null
  isStreaming?: boolean
}

// ── Helpers ──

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

function truncateTitle(title: string, max = 32): string {
  return title.length > max ? title.slice(0, max) + '...' : title
}

// ── Component ──

export default function ChatPage() {
  const { user } = useAuth()

  // ── Session state ──
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // ── Loading states ──
  const [loadingSessions, setLoadingSessions] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)

  // ── Delete state ──
  const [deleteTarget, setDeleteTarget] = useState<ChatSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  // ── Rename state ──
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const renameInputRef = useRef<HTMLInputElement>(null)

  // ── Refs ──
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // ─── Fetch sessions ────────────────────────────────────────

  const fetchSessions = useCallback(async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(50)

      if (error) throw error
      setSessions(data || [])
    } catch (err) {
      console.error('Failed to fetch chat sessions:', err)
    } finally {
      setLoadingSessions(false)
    }
  }, [user])

  useEffect(() => {
    setLoadingSessions(true)
    fetchSessions()
  }, [fetchSessions])

  // ─── Fetch messages for a session ──────────────────────────

  const fetchMessages = useCallback(async (sessionId: string) => {
    setLoadingMessages(true)
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('order_index', { ascending: true })

      if (error) throw error

      const displayMessages: DisplayMessage[] = (data || []).map((m) => ({
        id: m.id,
        role: m.role as MessageRole,
        content: m.content,
        created_at: m.created_at,
      }))

      setMessages(displayMessages)
      setShowSuggestions(displayMessages.length === 0)
    } catch (err) {
      console.error('Failed to fetch messages:', err)
      toast.error('Failed to load messages')
    } finally {
      setLoadingMessages(false)
    }
  }, [])

  useEffect(() => {
    if (activeSessionId) {
      fetchMessages(activeSessionId)
    }
  }, [activeSessionId, fetchMessages])

  // ─── Auto-scroll to bottom ────────────────────────────────

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // ─── Create new session ────────────────────────────────────

  const handleNewChat = useCallback(() => {
    setActiveSessionId(null)
    setMessages([])
    setSelectedNote(null)
    setShowSuggestions(true)
    abortRef.current?.abort()
  }, [])

  // ─── Select a session ─────────────────────────────────────

  const handleSelectSession = useCallback(
    async (session: ChatSession) => {
      setActiveSessionId(session.id)
      setShowSuggestions(false)
      if (window.innerWidth < 1024) setSidebarOpen(false)

      if (session.note_id) {
        try {
          const { data } = await supabase
            .from('notes')
            .select('id, title, content')
            .eq('id', session.note_id)
            .single()
          if (data) setSelectedNote(data)
        } catch {
          setSelectedNote(null)
        }
      } else {
        setSelectedNote(null)
      }
    },
    [],
  )

  // ─── Rename session ───────────────────────────────────────

  const startRenaming = useCallback((session: ChatSession) => {
    setRenamingId(session.id)
    setRenameValue(session.title || 'New Chat')
    setTimeout(() => renameInputRef.current?.focus(), 50)
  }, [])

  const confirmRename = useCallback(async () => {
    if (!renamingId || !renameValue.trim()) {
      setRenamingId(null)
      return
    }
    const newTitle = renameValue.trim()
    try {
      await supabase
        .from('chat_sessions')
        .update({ title: newTitle, updated_at: new Date().toISOString() })
        .eq('id', renamingId)

      setSessions((prev) =>
        prev.map((s) =>
          s.id === renamingId ? { ...s, title: newTitle } : s,
        ),
      )
      toast.success('Conversation renamed')
    } catch {
      toast.error('Failed to rename')
    } finally {
      setRenamingId(null)
    }
  }, [renamingId, renameValue])

  // ─── Send a message ────────────────────────────────────────

  const handleSend = useCallback(
    async (content: string) => {
      if (!user || sending) return

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setSending(true)
      setShowSuggestions(false)

      const userMessage: DisplayMessage = {
        id: `temp-${Date.now()}`,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      }

      const aiPlaceholder: DisplayMessage = {
        id: `temp-ai-${Date.now()}`,
        role: 'assistant',
        content: '',
        created_at: null,
        isStreaming: true,
      }

      setMessages((prev) => [...prev, userMessage, aiPlaceholder])

      try {
        let sessionId = activeSessionId

        if (!sessionId) {
          const { data: newSession, error: sessionError } = await supabase
            .from('chat_sessions')
            .insert({
              user_id: user.id,
              note_id: selectedNote?.id || null,
              note_title: selectedNote?.title || null,
              title: content.length > 50 ? content.slice(0, 50) + '...' : content,
            })
            .select('id')
            .single()

          if (sessionError) throw sessionError
          sessionId = newSession.id
          setActiveSessionId(sessionId)
          await fetchSessions()
        }

        const { data: savedUserMsg, error: userMsgError } = await supabase
          .from('chat_messages')
          .insert({
            session_id: sessionId,
            role: 'user',
            content,
            order_index: messages.filter((m) => !m.id.startsWith('temp-')).length,
          })
          .select('id, created_at')
          .single()

        if (userMsgError) throw userMsgError

        const historyMessages = [
          ...messages.filter((m) => !m.id.startsWith('temp-')),
          { role: 'user' as const, content },
        ]

        const aiResponse = await generateChatResponse(
          historyMessages.map((m) => ({ role: m.role, content: m.content })),
          selectedNote,
          controller.signal,
        )

        const aiMsgOrderIndex = messages.filter(
          (m) => !m.id.startsWith('temp-'),
        ).length + 1

        const { data: savedAiMsg, error: aiMsgError } = await supabase
          .from('chat_messages')
          .insert({
            session_id: sessionId,
            role: 'assistant',
            content: aiResponse,
            order_index: aiMsgOrderIndex,
          })
          .select('id, created_at')
          .single()

        if (aiMsgError) throw aiMsgError

        await supabase
          .from('chat_sessions')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', sessionId)

        setMessages((prev) => {
          const updated = [...prev]
          const userIdx = updated.findIndex((m) => m.id === userMessage.id)
          if (userIdx >= 0) {
            updated[userIdx] = {
              ...updated[userIdx],
              id: savedUserMsg.id,
              created_at: savedUserMsg.created_at,
            }
          }
          const aiIdx = updated.findIndex((m) => m.id === aiPlaceholder.id)
          if (aiIdx >= 0) {
            updated[aiIdx] = {
              id: savedAiMsg.id,
              role: 'assistant',
              content: aiResponse,
              created_at: savedAiMsg.created_at,
            }
          }
          return updated
        })

        await fetchSessions()
      } catch (err: any) {
        if (err?.name === 'AbortError') {
          setMessages((prev) =>
            prev.filter((m) => m.id !== aiPlaceholder.id && m.id !== userMessage.id),
          )
          return
        }

        console.error('Chat send failed:', err)
        toast.error(err?.message || 'Failed to send message. Please try again.')
        setMessages((prev) => prev.filter((m) => m.id !== aiPlaceholder.id))
      } finally {
        setSending(false)
      }
    },
    [user, sending, activeSessionId, selectedNote, messages, fetchSessions],
  )

  // ─── Regenerate last AI response ───────────────────────────

  const handleRegenerate = useCallback(async () => {
    if (!user || messages.length < 2 || sending) return

    let lastUserIdx = -1
    let lastAiIdx = -1

    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].isStreaming) return
      if (messages[i].role === 'assistant' && lastAiIdx === -1) lastAiIdx = i
      if (messages[i].role === 'user' && lastUserIdx === -1) lastUserIdx = i
    }

    if (lastUserIdx === -1 || lastAiIdx === -1) return

    const lastUserContent = messages[lastUserIdx].content
    const lastAiId = messages[lastAiIdx].id

    setMessages((prev) => prev.slice(0, lastAiIdx))

    if (!lastAiId.startsWith('temp-')) {
      await supabase.from('chat_messages').delete().eq('id', lastAiId).maybeSingle()
    }

    const safeMessages = messages.slice(0, lastUserIdx)
    setMessages(safeMessages)
    await handleSend(lastUserContent)
  }, [user, messages, sending, handleSend])

  // ─── Clear conversation ────────────────────────────────────

  const handleClear = useCallback(async () => {
    if (!activeSessionId) return
    try {
      await supabase.from('chat_messages').delete().eq('session_id', activeSessionId)
      setMessages([])
      setShowSuggestions(true)
      toast.success('Conversation cleared')
    } catch (err) {
      console.error('Failed to clear conversation:', err)
      toast.error('Failed to clear conversation')
    }
  }, [activeSessionId])

  // ─── Delete session ────────────────────────────────────────

  const handleDeleteSession = useCallback(async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await supabase.from('chat_sessions').delete().eq('id', deleteTarget.id)
      setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      setDeleteTarget(null)
      if (activeSessionId === deleteTarget.id) handleNewChat()
      toast.success('Conversation deleted')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete conversation')
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, activeSessionId, handleNewChat])

  // ─── Handle note selection ─────────────────────────────────

  const handleNoteSelect = useCallback((note: Note | null) => {
    setSelectedNote(note)
  }, [])

  const handleSuggestionClick = useCallback(
    (question: string) => {
      handleSend(question)
    },
    [handleSend],
  )

  // ─── Cleanup ──────────────────────────────────────────────

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  // ─── Determine active session title ────────────────────────

  const activeSession = sessions.find((s) => s.id === activeSessionId)

  // ─── Render ────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-4rem)] -mx-4 sm:-mx-6 lg:-mx-8 relative">
      {/* ── Conversation History Sidebar ── */}
      <>
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`
            flex-shrink-0 w-72 border-r border-border/60 bg-card/80 backdrop-blur-lg
            flex flex-col
            transition-all duration-300 ease-in-out z-30
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            fixed lg:relative lg:translate-x-0 inset-y-0 left-0
          `}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-border/60">
            <h2 className="text-xs font-bold text-foreground/50 uppercase tracking-[0.12em]">
              History
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-muted text-foreground/40 hover:text-foreground transition-colors duration-200 cursor-pointer"
              aria-label="Close sidebar"
            >
              <FiX size={15} />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="px-3 pt-3 pb-2">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 active:scale-[0.98] transition-all duration-200 text-sm font-medium shadow-sm shadow-primary/20 cursor-pointer"
            >
              <FiPlus size={15} />
              New conversation
            </button>
          </div>

          {/* Sessions List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar px-2 py-1 space-y-0.5">
            {loadingSessions ? (
              <div className="flex items-center justify-center py-12">
                <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : sessions.length > 0 ? (
              sessions.map((session) => (
                <div key={session.id} className="group relative">
                  <button
                    onClick={() => handleSelectSession(session)}
                    className={`w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer ${
                      activeSessionId === session.id
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground/60 hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <FiMessageCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      {renamingId === session.id ? (
                        <input
                          ref={renameInputRef}
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={confirmRename}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') confirmRename()
                            if (e.key === 'Escape') setRenamingId(null)
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full bg-muted text-sm text-foreground px-2 py-0.5 rounded border border-primary/40 focus:outline-none"
                        />
                      ) : (
                        <p className="truncate font-medium text-sm leading-snug">
                          {session.title || 'New Chat'}
                        </p>
                      )}
                      <p className="text-xs text-foreground/30 mt-1 flex items-center gap-1">
                        <FiClock size={10} />
                        {formatDate(session.updated_at || session.created_at)}
                      </p>
                    </div>
                  </button>

                  {/* Hover actions: Rename + Delete */}
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        startRenaming(session)
                      }}
                      className="p-1.5 rounded-md hover:bg-muted text-foreground/30 hover:text-foreground transition-all duration-200 cursor-pointer"
                      title="Rename"
                      aria-label="Rename conversation"
                    >
                      <FiEdit2 size={12} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleteTarget(session)
                      }}
                      className="p-1.5 rounded-md hover:bg-destructive/10 text-foreground/30 hover:text-destructive transition-all duration-200 cursor-pointer"
                      title="Delete conversation"
                      aria-label="Delete conversation"
                    >
                      <FiTrash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-12 text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 mb-3">
                  <FiMessageSquare size={18} className="text-primary" />
                </div>
                <p className="text-sm text-foreground/50">No conversations yet</p>
                <p className="text-xs text-foreground/30 mt-1">
                  Start a new chat to begin
                </p>
              </div>
            )}
          </div>
        </aside>
      </>

      {/* ── Main Chat Area ── */}
      <div className="flex-1 flex flex-col min-w-0 bg-background">
        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border/40 bg-card/30 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg hover:bg-muted text-foreground/40 hover:text-foreground transition-colors duration-200 cursor-pointer flex-shrink-0"
              aria-label="Toggle sidebar"
              title="Toggle conversation history"
            >
              <FiMenu size={17} />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="hidden sm:flex w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary items-center justify-center shadow-sm shadow-primary/20 flex-shrink-0">
                <FiCpu size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-heading font-semibold text-foreground flex items-center gap-2 truncate">
                  AI Study Assistant
                  {activeSession && (
                    <span className="hidden sm:inline text-xs text-foreground/30 font-normal truncate max-w-[160px]">
                      &middot; {truncateTitle(activeSession.title || 'New Chat', 28)}
                    </span>
                  )}
                </h1>
                <p className="text-xs text-foreground/40 truncate">
                  {selectedNote
                    ? `Studying: ${selectedNote.title}`
                    : 'Select a note for context-aware help'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {messages.length > 0 && (
              <button
                onClick={handleClear}
                disabled={sending}
                className="p-2 rounded-lg text-foreground/30 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <FiTrash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto custom-scrollbar"
        >
          {loadingMessages ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3">
                <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-foreground/40">Loading messages...</p>
              </div>
            </div>
          ) : messages.length > 0 ? (
            <div className="py-4">
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                  isStreaming={msg.isStreaming}
                  onRegenerate={
                    msg.role === 'assistant' && !msg.isStreaming
                      ? handleRegenerate
                      : undefined
                  }
                  timestamp={msg.created_at}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            !selectedNote ? (
              <div className="flex flex-col items-center justify-center h-full px-4 py-8">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/25">
                    <FiCpu size={28} className="text-white" />
                  </div>
                  <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 blur-md animate-pulse" />
                </div>
                <h2 className="text-xl sm:text-2xl font-heading font-bold text-foreground mb-2 text-center">
                  How can I help you study today?
                </h2>
                <p className="text-sm text-foreground/50 mb-8 text-center max-w-md">
                  Select a study note to provide context for your AI assistant, or just ask any question.
                </p>
                <NoteSelector selectedNote={selectedNote} onSelect={handleNoteSelect} />
              </div>
            ) : (
              <SuggestedQuestions
                noteTitle={selectedNote.title}
                onSelect={handleSuggestionClick}
                disabled={sending}
              />
            )
          )}
        </div>

        {/* Note Context Bar */}
        {selectedNote && (
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2 border-t border-border/40 bg-card/20">
            <div className="flex items-center gap-2 min-w-0">
              <FiFileText size={13} className="text-primary/60 flex-shrink-0" />
              <span className="text-xs text-foreground/50 truncate">
                Currently using: <span className="text-foreground/80 font-medium">{selectedNote.title}</span>
              </span>
            </div>
            <NoteSelector selectedNote={selectedNote} onSelect={handleNoteSelect} disabled={sending} />
          </div>
        )}

        {/* Input Area */}
        <ChatInput
          onSend={handleSend}
          disabled={!user}
          isLoading={sending}
          placeholder={
            selectedNote
              ? `Ask about \u201c${selectedNote.title}\u201d...`
              : 'Ask anything about your studies...'
          }
        />
      </div>

      {/* ── Delete Confirmation Dialog ── */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Conversation"
        message={`Are you sure you want to delete "${deleteTarget?.title || 'this conversation'}"? All messages will be permanently removed.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDeleteSession}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  )
}
