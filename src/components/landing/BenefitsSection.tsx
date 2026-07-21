/**
 * StudyMate AI — Benefits Section
 *
 * A comparison table highlighting traditional studying pain points
 * versus StudyMate AI solutions.
 */

import { FiCheck, FiX } from 'react-icons/fi'
import RevealOnScroll from './RevealOnScroll'

interface BenefitRow {
  aspect: string
  traditional: string
  studymate: string
}

const BENEFITS: BenefitRow[] = [
  {
    aspect: 'Note Review',
    traditional: 'Time-consuming manual reading',
    studymate: 'Instant AI-powered summaries',
  },
  {
    aspect: 'Practice Tests',
    traditional: 'Manual quiz creation',
    studymate: 'AI-generated quizzes instantly',
  },
  {
    aspect: 'Study Planning',
    traditional: 'No structure or deadlines',
    studymate: 'Personalized study plans',
  },
  {
    aspect: 'Doubt Resolution',
    traditional: 'Waiting for teacher/office hours',
    studymate: '24/7 AI learning assistant',
  },
  {
    aspect: 'Progress Tracking',
    traditional: 'No visibility into progress',
    studymate: 'Detailed analytics & insights',
  },
  {
    aspect: 'Content Retention',
    traditional: 'Forget within days',
    studymate: 'Active recall & spaced repetition',
  },
]

export default function BenefitsSection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll animation="animate-fade-in-up">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-xs font-semibold mb-4">
              Why Choose StudyMate AI
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4">
              Traditional Studying{' '}
              <span className="text-foreground/40">vs.</span>{' '}
              <span className="text-gradient">StudyMate AI</span>
            </h2>
            <p className="text-base sm:text-lg text-foreground/60 max-w-2xl mx-auto">
              See how AI transforms every aspect of your study routine.
            </p>
          </div>
        </RevealOnScroll>

        {/* Comparison table (mobile: card layout, desktop: grid) */}
        <div className="space-y-3">
          {/* Header row (hidden on mobile) */}
          <div className="hidden sm:grid grid-cols-3 gap-3 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-foreground/30">
            <div>Category</div>
            <div className="text-center">Traditional</div>
            <div className="text-center">StudyMate AI</div>
          </div>

          {BENEFITS.map((item, index) => (
            <RevealOnScroll
              key={index}
              animation="animate-fade-in-up"
              delay={`delay-${Math.min((index + 1) * 100, 500)}`}
            >
              <div className="feature-card-glass p-4 sm:p-5 cursor-pointer">
                {/* Mobile layout */}
                <div className="sm:hidden space-y-2">
                  <p className="text-sm font-bold text-foreground">{item.aspect}</p>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500/15 flex items-center justify-center mt-0.5">
                      <FiX size={11} className="benefit-cross" />
                    </span>
                    <p className="text-sm text-foreground/50">{item.traditional}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-green-500/15 flex items-center justify-center mt-0.5">
                      <FiCheck size={11} className="benefit-check" />
                    </span>
                    <p className="text-sm text-foreground/90 font-medium">
                      {item.studymate}
                    </p>
                  </div>
                </div>

                {/* Desktop layout */}
                <div className="hidden sm:grid grid-cols-3 gap-3 items-center">
                  <p className="text-sm font-semibold text-foreground">
                    {item.aspect}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
                      <FiX size={11} className="benefit-cross" />
                    </span>
                    <p className="text-sm text-foreground/50 text-center">
                      {item.traditional}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0">
                      <FiCheck size={11} className="benefit-check" />
                    </span>
                    <p className="text-sm text-foreground/90 font-medium text-center">
                      {item.studymate}
                    </p>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  )
}