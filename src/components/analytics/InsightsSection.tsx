/**
 * StudyMate AI — Insights Section
 *
 * Displays AI-powered study insights and recommendations.
 */

import type { Insight } from '../../types/analytics'

interface Props {
  insights: Insight[]
}

export default function InsightsSection({ insights }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold font-heading text-foreground">📊 AI Insights</h2>
        <p className="text-xs text-foreground/40 mt-0.5">Smart recommendations based on your activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {insights.map((insight, i) => (
          <div
            key={i}
            className="group rounded-xl bg-card border border-border p-4 transition-all duration-300 hover:border-primary/20 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5"
          >
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0 mt-0.5">{insight.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground/50 uppercase tracking-wider mb-0.5">
                  {insight.label}
                </p>
                <p className="text-sm font-semibold text-foreground truncate">{insight.value}</p>
                <p className="text-xs text-foreground/40 mt-1 leading-relaxed">{insight.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}