/**
 * StudyMate AI — FAQ Section
 *
 * An accessible accordion-style FAQ component.
 */

import { useState } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import RevealOnScroll from './RevealOnScroll'

interface FAQItem {
  question: string
  answer: string
}

const FAQ_DATA: FAQItem[] = [
  {
    question: 'Is StudyMate AI free to use?',
    answer:
      'Yes! StudyMate AI offers a generous free tier that includes AI note summarization, quiz generation, study planning, and chatbot access. No credit card is required to get started. Premium plans with advanced features are available for power users.',
  },
  {
    question: 'How does the AI summarization work?',
    answer:
      'When you upload or paste your notes, our AI analyzes the content using advanced natural language processing. It identifies key concepts, main ideas, and important details, then generates concise summaries in seconds. You can customize the length and focus areas of your summaries.',
  },
  {
    question: 'Is my data secure and private?',
    answer:
      'Absolutely. Your notes, study materials, and personal information are encrypted in transit and at rest using industry-standard protocols. We never share your data with third parties, and you can delete your account and all associated data at any time.',
  },
  {
    question: 'Can I use StudyMate AI on mobile?',
    answer:
      'Yes! StudyMate AI is fully responsive and works on any device with a modern web browser — smartphones, tablets, laptops, and desktops. A dedicated mobile app for iOS and Android is currently in development.',
  },
  {
    question: 'What subjects does StudyMate AI support?',
    answer:
      'StudyMate AI supports virtually any academic subject — from STEM fields like physics, chemistry, and computer science to humanities like history, literature, and philosophy. The AI adapts to the content you provide.',
  },
  {
    question: 'Can I export my notes and quizzes?',
    answer:
      'Yes! You can export your AI-generated summaries as PDF or text files, download your quizzes as printable documents, and share your study plans with classmates. Export options are available from your dashboard.',
  },
]

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section id="faq" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll animation="animate-fade-in-up">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/15 text-primary text-xs font-semibold mb-4">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4">
              Frequently Asked{' '}
              <span className="text-gradient">Questions</span>
            </h2>
            <p className="text-base sm:text-lg text-foreground/60 max-w-2xl mx-auto">
              Everything you need to know about StudyMate AI. Still have
              questions? Contact our team.
            </p>
          </div>
        </RevealOnScroll>

        <div className="space-y-3">
          {FAQ_DATA.map((item, index) => {
            const isOpen = openIndex === index
            return (
              <RevealOnScroll
                key={index}
                animation="animate-fade-in-up"
                delay={`delay-${Math.min((index + 1) * 100, 500)}`}
              >
                <div
                  className={`feature-card-glass overflow-hidden cursor-pointer transition-all duration-300 ${
                    isOpen ? 'border-primary/20' : ''
                  }`}
                >
                  {/* Question button */}
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                  >
                    <span className="text-sm sm:text-base font-semibold text-foreground pr-4">
                      {item.question}
                    </span>
                    <FiChevronDown
                      size={18}
                      className={`flex-shrink-0 text-primary transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Answer */}
                  <div
                    id={`faq-answer-${index}`}
                    role="region"
                    className={`faq-answer ${isOpen ? 'open' : ''}`}
                  >
                    <div>
                      <p className="px-5 sm:px-6 pb-5 sm:pb-6 text-sm text-foreground/60 leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            )
          })}
        </div>
      </div>
    </section>
  )
}