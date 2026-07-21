/**
 * StudyMate AI — Welcome Screen
 *
 * Beautiful welcome state shown before the first message:
 *  - AI Study Assistant icon
 *  - "How can I help you study today?"
 *  - Selected note name
 *  - 4 clickable suggestion cards
 */

import { FiCpu, FiFileText, FiBookOpen, FiZap, FiGlobe } from 'react-icons/fi'

const SUGGESTIONS = [
  {
    label: 'Summarize this note',
    icon: FiFileText,
    description: 'Get a concise overview of key points',
  },
  {
    label: 'Explain like I\'m a beginner',
    icon: FiBookOpen,
    description: 'Break down complex ideas simply',
  },
  {
    label: 'Generate exam questions',
    icon: FiZap,
    description: 'Test your knowledge with practice',
  },
  {
    label: 'Give real-world examples',
    icon: FiGlobe,
    description: 'Connect theory to practical use',
  },
]

interface SuggestedQuestionsProps {
  noteTitle: string
  onSelect: (question: string) => void
  disabled?: boolean
}

export default function SuggestedQuestions({
  noteTitle,
  onSelect,
  disabled = false,
}: SuggestedQuestionsProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 sm:px-6 py-8">
      {/* AI Icon */}
      <div className="relative mb-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/25">
          <FiCpu size={28} className="text-white" />
        </div>
        {/* Animated glow ring */}
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 blur-md animate-pulse" />
      </div>

      {/* Heading */}
      <h2 className="text-xl sm:text-2xl font-heading font-bold text-foreground mb-2 text-center">
        How can I help you study today?
      </h2>

      {/* Note context */}
      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary mb-8 max-w-full">
        <FiFileText size={14} />
        <span className="truncate max-w-[240px] sm:max-w-sm">{noteTitle}</span>
      </div>

      {/* Suggestion cards in a 2x2 grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
        {SUGGESTIONS.map((suggestion) => {
          const Icon = suggestion.icon
          return (
            <button
              key={suggestion.label}
              onClick={() => onSelect(suggestion.label)}
              disabled={disabled}
              className="group flex items-start gap-3 p-4 rounded-xl bg-card border border-border/70 hover:border-primary/30 hover:bg-primary/5 transition-all duration-300 text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 group-hover:scale-105 transition-all duration-300">
                <Icon size={18} className="text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors duration-200">
                  {suggestion.label}
                </p>
                <p className="text-xs text-foreground/40 mt-0.5">
                  {suggestion.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Or type your own message hint */}
      <p className="text-xs text-foreground/25 mt-6 text-center">
        or type your own question below
      </p>
    </div>
  )
}