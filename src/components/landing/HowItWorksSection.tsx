/**
 * StudyMate AI — How It Works Section
 *
 * A clean 4-step timeline showing the user journey
 * from signup to smarter studying.
 */

import {
  FiUserPlus,
  FiEdit3,
  FiCpu,
  FiAward,
} from 'react-icons/fi'
import RevealOnScroll from './RevealOnScroll'

const STEPS = [
  {
    icon: FiUserPlus,
    title: 'Create an Account',
    description:
      'Sign up for free in under 30 seconds. No credit card required — just your email and a password to get started.',
    color: 'text-primary',
    bgColor: 'bg-primary/10 border-primary/20',
  },
  {
    icon: FiEdit3,
    title: 'Upload or Write Notes',
    description:
      'Paste your lecture notes, upload a document, or write directly in the editor. StudyMate supports plain text and rich content.',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10 border-blue-500/20',
  },
  {
    icon: FiCpu,
    title: 'AI Processes Your Content',
    description:
      'Our AI analyzes your material, identifies key concepts, and generates summaries, quizzes, study plans, and flashcards automatically.',
    color: 'text-primary',
    bgColor: 'bg-primary/10 border-primary/20',
  },
  {
    icon: FiAward,
    title: 'Learn Smarter',
    description:
      'Review concise summaries, test yourself with quizzes, follow your personalized study plan, and ask our AI chatbot anything.',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10 border-green-500/20',
  },
]

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <RevealOnScroll animation="animate-fade-in-up">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-xs font-semibold mb-4">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4">
              From Notes to{' '}
              <span className="text-gradient">Knowledge</span>
            </h2>
            <p className="text-base sm:text-lg text-foreground/60 max-w-2xl mx-auto">
              Four simple steps to transform the way you study. No setup, no
              complexity — just smarter learning.
            </p>
          </div>
        </RevealOnScroll>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical connector line (desktop) */}
          <div className="hidden sm:block absolute left-[31px] top-0 bottom-0 step-connector" />

          <div className="space-y-10 sm:space-y-12">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <RevealOnScroll
                  key={index}
                  animation="animate-fade-in-up"
                  delay={`delay-${(index + 1) * 100}`}
                >
                  <div className="flex items-start gap-5 sm:gap-6">
                    {/* Step circle */}
                    <div
                      className={`relative z-10 flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center border ${step.bgColor}`}
                    >
                      <Icon size={24} className={step.color} />
                      {/* Step number */}
                      <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-primary/20">
                        {index + 1}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 pt-2">
                      <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm sm:text-base text-foreground/60 leading-relaxed max-w-lg">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </RevealOnScroll>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}