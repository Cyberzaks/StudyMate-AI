/**
 * StudyMate AI — Scroll Reveal Wrapper
 *
 * Animates its children into view using the Intersection Observer API.
 * Supports reduced-motion preferences.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react'

interface RevealOnScrollProps {
  children: ReactNode
  /** One of the animation utility classes (e.g. 'animate-fade-in-up') */
  animation?: string
  /** Delay class like 'delay-200' */
  delay?: string
  /** Optional class to add when visible */
  className?: string
  /** Root margin for triggering (default: '0px 0px -80px 0px') */
  margin?: string
  /** Only animate once (default: true) */
  once?: boolean
}

export default function RevealOnScroll({
  children,
  animation = 'animate-fade-in-up',
  delay = '',
  className = '',
  margin = '0px 0px -80px 0px',
  once = true,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    // Respect reduced motion
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (prefersReducedMotion) {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (once) {
            observer.unobserve(element)
          }
        } else if (!once) {
          setIsVisible(false)
        }
      },
      { rootMargin: margin, threshold: 0.1 }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [margin, once])

  return (
    <div
      ref={ref}
      className={`${className} ${isVisible ? `${animation} ${delay}` : 'opacity-0'}`}
      style={{ willChange: 'opacity, transform' }}
    >
      {children}
    </div>
  )
}
