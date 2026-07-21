/**
 * StudyMate AI — Features Section
 *
 * Six premium feature cards with glassmorphism effect,
 * hover animations, and modern icons.
 */

import {
  FiFileText,
  FiZap,
  FiCalendar,
  FiMessageSquare,
  FiBarChart2,
  FiCloud,
} from 'react-icons/fi'
import RevealOnScroll from './RevealOnScroll'

interface Feature {
  icon: React.ComponentType<{ size?: number; className?: string }>
  title: string
  description: string
  accent: string
}

const FEATURES: Feature[] = [
  {
    icon: FiFileText,
    title: 'AI Note Summarizer',
    description:
      'Upload your lecture notes and get concise AI-powered summaries that capture key concepts, saving hours of manual review time.',
    accent: 'from-primary/20 to-primary/5',
  },
  {
    icon: FiZap,
    title: 'AI Quiz Generator',
    description:
      'Turn any topic into interactive practice quizzes. Test your knowledge with multiple-choice, fill-in-the-blank, and flashcard-style questions.',
    accent: 'from-blue-500/20 to-blue-500/5',
  },
  {
    icon: FiCalendar,
    title: 'AI Study Planner',
    description:
      'Create personalized study schedules based on your deadlines, course load, and learning pace. Get reminders and track your progress.',
    accent: 'from-primary/20 to-accent/5',
  },
  {
    icon: FiMessageSquare,
    title: 'AI Academic Chatbot',
    description:
      'Ask questions about your study material in natural language. Get instant explanations, examples, and clarifications powered by AI.',
    accent: 'from-green-500/20 to-green-500/5',
  },
  {
    icon: FiBarChart2,
    title: 'Progress Tracking',
    description:
      'Monitor your learning journey with detailed analytics. See strengths, weaknesses, and study patterns to optimize your approach.',
    accent: 'from-amber-500/20 to-amber-500/5',
  },
  {
    icon: FiCloud,
    title: 'Secure Cloud Storage',
    description:
      'All your notes, quizzes, and study plans are securely stored in the cloud. Access them anytime, anywhere, on any device.',
    accent: 'from-blue-500/20 to-primary/5',
  },
]

export default function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 sm:py-32 overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-background pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <RevealOnScroll animation="animate-fade-in-up">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-xs font-semibold mb-4">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4">
              Everything You Need to{' '}
              <span className="text-gradient">Study Smarter</span>
            </h2>
            <p className="text-base sm:text-lg text-foreground/60 max-w-2xl mx-auto">
              Six AI-powered tools working together to help you learn faster,
              retain more, and stay organized throughout your academic journey.
            </p>
          </div>
        </RevealOnScroll>

        {/* Features grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 stagger-children">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="feature-card-glass p-6 sm:p-7 flex flex-col cursor-pointer"
              >
                {/* Gradient icon background */}
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feature.accent} border border-primary/10 mb-5`}
                >
                  <Icon size={22} className="text-primary" />
                </div>

                <h3 className="text-lg font-bold mb-3 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm text-foreground/60 leading-relaxed flex-1">
                  {feature.description}
                </p>

                {/* Bottom accent line */}
                <div className="mt-5 w-8 h-0.5 rounded-full bg-gradient-to-r from-primary to-accent opacity-50" />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}