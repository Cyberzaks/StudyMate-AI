/**
 * StudyMate AI — Gamification Section
 *
 * Shows current level, XP progress bar, streaks, badges, and achievements.
 */

import { FiAward, FiTrendingUp, FiCalendar, FiStar } from 'react-icons/fi'
import type { GamificationData } from '../../types/analytics'

interface Props {
  data: GamificationData
}

export default function GamificationSection({ data }: Props) {
  const xpPercent = Math.min(Math.round((data.currentXp / data.xpToNextLevel) * 100), 100)
  const unlockedBadges = data.badges.filter((b) => b.unlocked).length
  const totalBadges = data.badges.length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold font-heading text-foreground">🏆 Gamification</h2>
        <p className="text-xs text-foreground/40 mt-0.5">Level up your learning journey</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Level & XP */}
        <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20 md:col-span-2">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs text-foreground/50 font-medium uppercase tracking-wider">Current Level</p>
              <p className="text-3xl font-bold font-heading text-gradient mt-1">Level {data.level}</p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10">
              <FiTrendingUp className="text-primary" size={22} />
            </div>
          </div>

          {/* XP Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-foreground/50">{data.currentXp} XP</span>
              <span className="text-foreground/50">{data.xpToNextLevel} XP to next level</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-700 ease-out"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streaks */}
        <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs text-foreground/50 font-medium uppercase tracking-wider">Streaks</p>
            <div className="p-2.5 rounded-lg bg-amber-500/10">
              <FiCalendar className="text-amber-400" size={18} />
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-2xl font-bold text-foreground">{data.currentStreak}</p>
              <p className="text-xs text-foreground/40">Current streak</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{data.longestStreak}</p>
              <p className="text-xs text-foreground/40">Longest streak</p>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
          <div className="flex items-start justify-between mb-3">
            <p className="text-xs text-foreground/50 font-medium uppercase tracking-wider">Badges</p>
            <div className="p-2.5 rounded-lg bg-emerald-500/10">
              <FiStar className="text-emerald-400" size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground">{unlockedBadges}/{totalBadges}</p>
          <p className="text-xs text-foreground/40 mt-1">Badges earned</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {data.badges.filter((b) => b.unlocked).slice(0, 5).map((badge) => (
              <span key={badge.id} className="text-base" title={badge.title}>{badge.icon}</span>
            ))}
            {unlockedBadges > 5 && (
              <span className="text-xs text-foreground/40 flex items-center">+{unlockedBadges - 5}</span>
            )}
          </div>
        </div>
      </div>

      {/* All Badges Grid */}
      <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
        <div className="flex items-center gap-2 mb-4">
          <FiAward className="text-primary" size={16} />
          <h3 className="text-sm font-semibold text-foreground">All Badges</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {data.badges.map((badge) => (
            <div
              key={badge.id}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-lg text-center transition-all duration-200 ${
                badge.unlocked
                  ? 'bg-primary/5 border border-primary/15'
                  : 'bg-muted/50 border border-border/50 opacity-40 grayscale'
              }`}
            >
              <span className="text-2xl">{badge.icon}</span>
              <p className={`text-xs font-medium ${badge.unlocked ? 'text-foreground' : 'text-foreground/40'}`}>
                {badge.title}
              </p>
              <p className="text-[10px] text-foreground/40 leading-tight">{badge.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      {data.achievements.length > 0 && (
        <div className="rounded-xl bg-card border border-border p-5 transition-all duration-300 hover:border-primary/20">
          <h3 className="text-sm font-semibold text-foreground mb-4">🏅 Achievements</h3>
          <div className="space-y-3">
            {data.achievements.map((achievement) => (
              <div key={achievement.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                <span className="text-xl">{achievement.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{achievement.title}</p>
                  <p className="text-xs text-foreground/50 truncate">{achievement.description}</p>
                </div>
                <span className="text-[10px] text-foreground/30 whitespace-nowrap">
                  {new Date(achievement.unlockedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}