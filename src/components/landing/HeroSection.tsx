/**
 * StudyMate AI — Hero Section (Premium)
 *
 * The first section visitors see. Features animated gradient text,
 * floating background orbs, a dashboard mockup illustration, and
 * prominent CTAs.
 */

import { Link } from 'react-router-dom'
import { FiArrowRight, FiPlay } from 'react-icons/fi'
import { APP_NAME, APP_TAGLINE } from '../../constants/config'
import DashboardMockup from './DashboardMockup'
import RevealOnScroll from './RevealOnScroll'

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden pt-20"
    >
      {/* Deep background */}
      <div className="absolute inset-0 bg-background" />

      {/* Floating gradient orbs */}
      <div className="absolute top-[-5%] right-[-5%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[140px] animate-float pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-5%] w-[450px] h-[450px] rounded-full bg-accent/8 blur-[120px] animate-float-delayed pointer-events-none" />
      <div
        className="absolute top-[40%] left-[20%] w-[300px] h-[300px] rounded-full bg-primary/5 blur-[100px] animate-float pointer-events-none"
        style={{ animationDelay: '-3s' }}
      />

      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(124, 58, 237, 0.5) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left: Text Content */}
          <div className="flex-1 text-center lg:text-left">
            <RevealOnScroll animation="animate-fade-in-up" delay="delay-100">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-xs font-semibold mb-6">
                <span className="w-2 h-2 rounded-full bg-primary animate-status-pulse" />
              
              </div>
            </RevealOnScroll>

            <RevealOnScroll animation="animate-fade-in-up" delay="delay-200">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-heading font-extrabold leading-tight mb-4">
                <span className="text-gradient-animated">{APP_NAME}</span>
                <br />
                <span className="text-foreground">{APP_TAGLINE}</span>
              </h1>
            </RevealOnScroll>

            <RevealOnScroll animation="animate-fade-in-up" delay="delay-300">
              <p className="text-base sm:text-lg md:text-xl text-foreground/60 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                Transform your study sessions with AI-powered note
                summarization, smart quiz generation, personalized study plans,
                and an intelligent academic chatbot — all in one place.
              </p>
            </RevealOnScroll>

            <RevealOnScroll animation="animate-fade-in-up" delay="delay-400">
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-white font-semibold text-base hover:opacity-90 hover:shadow-2xl hover:shadow-primary/25 animate-pulse-glow transition-all duration-300 cursor-pointer"
                >
                  Get Started Free
                  <FiArrowRight size={18} />
                </Link>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault()
                    document
                      .getElementById('features')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-border text-foreground/80 font-semibold text-base hover:bg-card hover:border-primary/30 hover:text-foreground transition-all duration-300 cursor-pointer"
                >
                  <FiPlay size={16} />
                  See How It Works
                </a>
              </div>
            </RevealOnScroll>

            <RevealOnScroll animation="animate-fade-in-up" delay="delay-500">
              {/* Trust indicators */}
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-foreground/40">
                <span className="flex items-center gap-1.5">
                  <FiArrowRight size={12} className="text-primary rotate-45" />
                  Free to use
                </span>
                <span className="flex items-center gap-1.5">
                  <FiArrowRight size={12} className="text-primary rotate-45" />
                  No credit card
                </span>
                <span className="flex items-center gap-1.5">
                  <FiArrowRight size={12} className="text-primary rotate-45" />
                  Built for students
                </span>
              </div>
            </RevealOnScroll>
          </div>

          {/* Right: Dashboard Mockup */}
          <div className="flex-1 w-full max-w-lg lg:max-w-none">
            <RevealOnScroll animation="animate-fade-in-up" delay="delay-300">
              <DashboardMockup />
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  )
}
