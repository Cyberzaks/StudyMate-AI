/**
 * StudyMate AI — Professional Footer
 *
 * Full footer with logo, quick links, social icons,
 * contact information, and copyright.
 */

import { Link } from 'react-router-dom'
import { FiMail, FiHeart } from 'react-icons/fi'
import { SiGithub, SiX } from 'react-icons/si'
import { FaLinkedin } from 'react-icons/fa6'
import { APP_NAME } from '../../constants/config'
import AppLogo from '../ui/AppLogo'

const QUICK_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
]

const RESOURCES = [
  { label: 'Blog', href: '#' },
  { label: 'Documentation', href: '#' },
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
]
const SOCIAL_LINKS = [
  { icon: SiGithub, href: '#', label: 'GitHub' },
  { icon: SiX, href: '#', label: 'X (Twitter)' },
  { icon: FaLinkedin, href: '#', label: 'LinkedIn' },
]

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    const targetId = href.replace('#', '')
    const target = document.getElementById(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <footer id="contact" className="relative border-t border-border/40">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 group mb-4 cursor-pointer"
              aria-label={`${APP_NAME} home`}
            >
              <AppLogo compact />
            </Link>
            <p className="text-sm text-foreground/50 leading-relaxed max-w-xs mb-4">
              Your smart learning partner. AI-powered study tools to help you
              learn faster, retain more, and achieve your academic goals.
            </p>
            {/* Heart badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
              <FiHeart size={12} />
              Made for students
            </span>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => scrollToTop(e, link.href)}
                    className="text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/login"
                  className="text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
                >
                  Get Started
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5">
              {RESOURCES.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 cursor-pointer"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              Connect With Us
            </h4>
            <a
              href="mailto:hello@studymate.app"
              className="flex items-center gap-2 text-sm text-foreground/50 hover:text-foreground transition-colors duration-200 mb-6 cursor-pointer"
            >
              <FiMail size={14} />
              hello@studymate.app
            </a>

            {/* Social icons */}
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-foreground/40 hover:text-primary hover:bg-primary/10 border border-border/40 hover:border-primary/20 transition-all duration-200 cursor-pointer"
                    aria-label={social.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={16} />
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-foreground/40">
          <p>
            &copy; {currentYear} {APP_NAME}. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5">
            Built by {' '}
            <span className="inline-flex items-center gap-1 font-semibold text-foreground/60">
             {/* <FiHeart size={11} className="text-primary" />*/}
              Zakariyya Abdullahi
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}