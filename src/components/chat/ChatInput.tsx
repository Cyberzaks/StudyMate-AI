/**
 * StudyMate AI — Premium Chat Input
 *
 * ChatGPT-style input bar with:
 *  - Rounded container with gradient border
 *  - Auto-resizing textarea
 *  - Send button (only active with text)
 *  - Enter to send, Shift+Enter for newline
 *  - Character counter
 *  - Disabled/loading states
 */

import { useState, useRef, useEffect } from 'react'
import { FiSend, FiLoader } from 'react-icons/fi'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
  isLoading?: boolean
  placeholder?: string
  maxLength?: number
}

export default function ChatInput({
  onSend,
  disabled = false,
  isLoading = false,
  placeholder = 'Ask anything about your studies...',
  maxLength = 2000,
}: ChatInputProps) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`
    }
  }, [input])

  // Focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const trimmed = input.trim()
  const charCount = input.length
  const canSend = trimmed.length > 0 && !disabled && !isLoading

  const handleSubmit = () => {
    if (!canSend) return
    onSend(trimmed)
    setInput('')
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="border-t border-border/60 bg-gradient-to-t from-background via-background to-transparent pt-3 pb-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="relative flex items-end gap-2 bg-card border border-border/70 rounded-2xl px-4 py-3 focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-300 shadow-sm shadow-black/5">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              if (e.target.value.length <= maxLength) {
                setInput(e.target.value)
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || isLoading}
            rows={1}
            className="flex-1 bg-transparent resize-none text-sm text-foreground placeholder:text-foreground/25 focus:outline-none max-h-[160px] leading-relaxed py-0.5 disabled:opacity-50 scrollbar-thin"
            aria-label="Chat input"
          />

          {/* Character counter */}
          {charCount > 0 && (
            <span
              className={`flex-shrink-0 text-xs mt-auto mb-0.5 ${
                charCount > maxLength * 0.9
                  ? 'text-destructive'
                  : 'text-foreground/20'
              }`}
            >
              {charCount}/{maxLength}
            </span>
          )}

          {/* Send button */}
          <button
            onClick={handleSubmit}
            disabled={!canSend}
            className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
              canSend
                ? 'bg-primary text-white hover:bg-primary/90 shadow-sm shadow-primary/25 active:scale-95'
                : 'bg-muted text-foreground/20 cursor-not-allowed'
            }`}
            aria-label="Send message"
            title="Send message (Enter)"
          >
            {isLoading ? (
              <FiLoader size={16} className="animate-spin" />
            ) : (
              <FiSend size={14} className={canSend ? '' : ''} />
            )}
          </button>
        </div>

        {/* Helper text */}
        <p className="text-[11px] text-foreground/20 text-center mt-2 select-none">
          Press <kbd className="px-1 py-0.5 rounded bg-muted text-foreground/30 font-mono text-[10px]">Enter</kbd> to send &middot;{' '}
          <kbd className="px-1 py-0.5 rounded bg-muted text-foreground/30 font-mono text-[10px]">Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  )
}