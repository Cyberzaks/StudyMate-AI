/**
 * StudyMate AI — Call-to-Action Section
 *
 * Large, prominent CTA section before the footer
 * with animated glow effects and clear value proposition.
 */

import { Link } from 'react-router-dom'
import { FiArrowRight, FiCheck } from 'react-icons/fi'
import { APP_NAME } from '../../constants/config'
import RevealOnScroll from './RevealOnScroll'

const CHECK_POINTS = [
  'Free to get started',
  'No credit card required',
  'AI-powered tools',
  'Cancel anytime',
]

export default function CTASection() {
  return (
    <section className="relative py-24 sm:py-28 overflow-hidden">
      {/* Background with strong gradient */}
      <div className="absolute inset-0 bg-hero" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <RevealOnScroll animation="animate-scale-in">
          <div className="feature-card-glass p-8 sm:p-12 lg:p-16 border-primary/20">
            <RevealOnScroll animation="animate-fade-in-up" delay="delay-100">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4">
                Ready to{' '}
                <span className="text-gradient">Study Smarter?</span>
              </h2>
              <p className="text-base sm:text-lg text-foreground/60 mb-8 max-w-lg mx-auto">
                Join thousands of students who have transformed their study
                habits with {APP_NAME}. Start learning smarter today.
              </p>
            </RevealOnScroll>

            {/* Check points */}
            <RevealOnScroll animation="animate-fade-in-up" delay="delay-200">
              <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mb-8">
                {CHECK_POINTS.map((point, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1.5 text-sm text-foreground/50"
                  >
                    <FiCheck size={14} className="text-primary" />
                    {point}
                  </span>
                ))}
              </div>
            </RevealOnScroll>

            <RevealOnScroll animation="animate-fade-in-up" delay="delay-300">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-white font-bold text-base hover:opacity-90 hover:shadow-2xl hover:shadow-primary/30 animate-pulse-glow transition-all duration-300 cursor-pointer"
              >
                Get Started Free
                <FiArrowRight size={20} />
              </Link>
            </RevealOnScroll>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  )
}