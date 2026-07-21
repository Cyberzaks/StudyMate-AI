/**
 * StudyMate AI — Premium Chat Message Bubble
 *
 * Modern rounded chat bubbles with:
 *  - User: right-aligned, purple accent
 *  - AI: left-aligned, dark card, AI avatar
 *  - Full Markdown rendering with code blocks
 *  - Action buttons: Copy, Regenerate, Like, Dislike
 *  - Typing / streaming animation
 */

import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  FiCopy,
  FiCheck,
  FiRefreshCw,
  FiThumbsUp,
  FiThumbsDown,
  FiUser,
  FiCpu,
} from 'react-icons/fi'
import type { Components } from 'react-markdown'
import toast from 'react-hot-toast'

// ── Styled Markdown components ──

const markdownComponents: Components = {
  h1: ({ children, ...props }) => (
    <h1 className="text-lg font-heading font-bold mt-5 mb-3 text-foreground first:mt-0" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2 className="text-base font-heading font-semibold mt-4 mb-2 text-primary" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="text-sm font-heading font-semibold mt-3 mb-2 text-foreground" {...props}>
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p className="text-sm text-foreground/85 leading-relaxed mb-3 last:mb-0" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul className="list-disc list-outside ml-4 mb-3 space-y-1 text-sm text-foreground/85" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="list-decimal list-outside ml-4 mb-3 space-y-1 text-sm text-foreground/85" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="text-sm text-foreground/85" {...props}>
      {children}
    </li>
  ),
  strong: ({ children, ...props }) => (
    <strong className="font-bold text-foreground" {...props}>
      {children}
    </strong>
  ),
  hr: () => <hr className="border-border my-4" />,
  blockquote: ({ children, ...props }) => (
    <blockquote className="border-l-3 border-primary/30 pl-3 py-1 mb-3 italic text-foreground/60 text-sm" {...props}>
      {children}
    </blockquote>
  ),
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')
    const codeString = String(children).replace(/\n$/, '')
    if (match) {
      return (
        <div className="relative group/code my-2">
          <div className="flex items-center justify-between px-3 py-1.5 rounded-t-lg bg-[#0d1117] border border-border/40 border-b-0">
            <span className="text-xs text-foreground/40 font-mono">{match[1]}</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(codeString)
                toast.success('Code copied')
              }}
              className="text-xs text-foreground/40 hover:text-foreground transition-colors duration-200 cursor-pointer"
            >
              Copy code
            </button>
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderRadius: '0 0 0.5rem 0.5rem',
              fontSize: '0.8rem',
              background: '#0d1117',
            }}
          >
            {codeString}
          </SyntaxHighlighter>
        </div>
      )
    }
    return (
      <code
        className="bg-muted px-1.5 py-0.5 rounded-md text-sm text-primary font-mono"
        {...props}
      >
        {children}
      </code>
    )
  },
  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:text-primary/80 underline transition-colors duration-200"
      >
        {children}
      </a>
    )
  },
}

// ── Types ──

interface ChatMessageProps {
  role: 'user' | 'assistant' | 'system'
  content: string
  isStreaming?: boolean
  onRegenerate?: () => void
  timestamp?: string | null
}

// ── Component ──

export default function ChatMessage({
  role,
  content,
  isStreaming = false,
  onRegenerate,
  timestamp,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false)
  const [liked, setLiked] = useState<'like' | 'dislike' | null>(null)
  const [displayedContent, setDisplayedContent] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const isUser = role === 'user'
  const isAssistant = role === 'assistant'

  // Don't render system messages
  if (role === 'system') return null

  // ── Streaming effect for new AI messages ──
  useEffect(() => {
    if (!isAssistant || !content || isStreaming) {
      setDisplayedContent(content || '')
      return
    }

    // If content is already fully displayed, skip
    if (displayedContent === content) return

    let index = 0
    setDisplayedContent('')

    intervalRef.current = setInterval(() => {
      index++
      setDisplayedContent(content.slice(0, index))
      if (index >= content.length) {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    }, 15) // 15ms per char ≈ fast typewriter

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    // Only run on mount OR when content changes significantly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, isAssistant])

  const isCompletelyStreamed = displayedContent.length >= (content?.length || 0)

  // ── Copy handler ──
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  // ── Time formatting ──
  const formatTime = (ts: string | null | undefined) => {
    if (!ts) return ''
    const date = new Date(ts)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // ── Render ──
  return (
    <div
      className={`flex gap-3 px-4 sm:px-6 lg:px-8 py-3 group animate-fade-in ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
      style={{ animationDelay: '0s' }}
    >
      {/* Avatar — only for AI */}
      {isAssistant && (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-sm shadow-primary/20">
          <FiCpu size={15} className="text-white" />
        </div>
      )}

      {/* Spacer for user avatar spot (no avatar shown for user) */}
      {isUser && <div className="flex-shrink-0 w-8" />}

      {/* Message bubble */}
      <div
        className={`max-w-[85%] lg:max-w-[75%] xl:max-w-[65%] min-w-0 ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        {/* Role label */}
        <div className={`flex items-center gap-2 mb-1.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
          <span className={`text-xs font-medium ${isUser ? 'text-primary/60' : 'text-foreground/40'}`}>
            {isUser ? 'You' : 'AI Study Assistant'}
          </span>
          {timestamp && (
            <span className="text-xs text-foreground/25">{formatTime(timestamp)}</span>
          )}
        </div>

        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? 'bg-primary/15 text-foreground border border-primary/10 rounded-tr-md'
              : 'bg-card/80 border border-border/60 rounded-tl-md'
          }`}
        >
          {/* Content with Markdown */}
          <div className="prose-custom text-sm leading-relaxed">
            {isAssistant && !isCompletelyStreamed && displayedContent ? (
              <>
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {displayedContent}
                </ReactMarkdown>
                {/* Blinking cursor at end of streaming */}
                <span className="inline-block w-[2px] h-[1em] bg-primary/70 ml-0.5 animate-pulse align-middle" />
              </>
            ) : (
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {content || ''}
              </ReactMarkdown>
            )}
          </div>
        </div>

        {/* Action buttons — only for AI messages that have finished streaming */}
        {isAssistant && isCompletelyStreamed && content && (
          <div className="flex items-center gap-1 mt-1.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {/* Copy */}
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg text-foreground/30 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
              title="Copy response"
              aria-label="Copy response"
            >
              {copied ? <FiCheck size={13} className="text-emerald-400" /> : <FiCopy size={13} />}
            </button>

            {/* Regenerate */}
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="p-1.5 rounded-lg text-foreground/30 hover:text-foreground hover:bg-muted transition-all duration-200 cursor-pointer"
                title="Regenerate response"
                aria-label="Regenerate response"
              >
                <FiRefreshCw size={13} />
              </button>
            )}

            {/* Like */}
            <button
              onClick={() => setLiked(liked === 'like' ? null : 'like')}
              className={`p-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                liked === 'like'
                  ? 'text-emerald-400 bg-emerald-500/10'
                  : 'text-foreground/30 hover:text-foreground hover:bg-muted'
              }`}
              title="Like"
              aria-label="Like response"
            >
              <FiThumbsUp size={12} />
            </button>

            {/* Dislike */}
            <button
              onClick={() => setLiked(liked === 'dislike' ? null : 'dislike')}
              className={`p-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                liked === 'dislike'
                  ? 'text-destructive bg-destructive/10'
                  : 'text-foreground/30 hover:text-foreground hover:bg-muted'
              }`}
              title="Dislike"
              aria-label="Dislike response"
            >
              <FiThumbsDown size={12} />
            </button>
          </div>
        )}

        {/* Streaming typing indicator for empty assistant message */}
        {isStreaming && !content && (
          <div className="flex items-center gap-1.5 px-4 py-3">
            <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  )
}