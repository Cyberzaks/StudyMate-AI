/**
 * StudyMate AI — Testimonials Section
 *
 * Student testimonial cards with realistic quotes, avatars,
 * and star ratings.
 */

import { FiStar } from 'react-icons/fi'
import RevealOnScroll from './RevealOnScroll'

interface Testimonial {
  name: string
  role: string
  avatar: string
  quote: string
  rating: number
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Sarah Chen',
    role: 'Computer Science, Stanford',
    avatar: 'SC',
    quote:
      'StudyMate AI completely changed how I prepare for exams. The AI summarizer condenses 50-page lecture notes into clear, digestible summaries in seconds. My GPA improved by a full letter grade this semester.',
    rating: 5,
  },
  {
    name: 'James Rodriguez',
    role: 'Pre-Med, UCLA',
    avatar: 'JR',
    quote:
      'The quiz generator is a game-changer for med school. I upload my anatomy notes, and within minutes I have practice questions that actually test my weak spots. The chatbot is like having a tutor available 24/7.',
    rating: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Business, NYU',
    avatar: 'PP',
    quote:
      'I used to spend hours making study guides. Now StudyMate does it automatically and the study planner keeps me on track. Best study tool I have ever used — and it is completely free to start.',
    rating: 5,
  },
]

export default function TestimonialsSection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll animation="animate-fade-in-up">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-xs font-semibold mb-4">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4">
              Loved by{' '}
              <span className="text-gradient">Students</span>
            </h2>
            <p className="text-base sm:text-lg text-foreground/60 max-w-2xl mx-auto">
              Hear from students who transformed their study habits with
              StudyMate AI.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, index) => (
            <RevealOnScroll
              key={index}
              animation="animate-fade-in-up"
              delay={`delay-${(index + 1) * 150}`}
            >
              <div className="testimonial-card p-6 sm:p-7 flex flex-col h-full cursor-pointer">
                {/* Rating stars */}
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <FiStar
                      key={i}
                      size={16}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-sm text-foreground/70 leading-relaxed flex-1 mb-6 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>

                {/* Avatar + Name */}
                <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {t.name}
                    </p>
                    <p className="text-xs text-foreground/40">{t.role}</p>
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