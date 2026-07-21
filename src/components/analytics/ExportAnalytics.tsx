/**
 * StudyMate AI — Export Analytics
 *
 * Export analytics data as PDF or CSV.
 */

import { useState } from 'react'
import { FiDownload, FiFileText, FiGrid } from 'react-icons/fi'
import type { AnalyticsData } from '../../types/analytics'
import toast from 'react-hot-toast'

interface Props {
  data: AnalyticsData
  timeRange: string
}

export default function ExportAnalytics({ data, timeRange }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [exporting, setExporting] = useState(false)

  const handleExportPdf = async () => {
    try {
      setExporting(true)
      const { default: jsPDF } = await import('jspdf')

      const doc = new jsPDF('p', 'mm', 'a4')
      const pageWidth = 210
      const margin = 20
      let y = 25

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(20)
      doc.setTextColor(124, 58, 237)
      doc.text('StudyMate AI — Analytics Report', margin, y)
      y += 10

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(100, 100, 100)
      doc.text(`Period: ${timeRange === 'all' ? 'All Time' : `Last ${timeRange}`}`, margin, y)
      doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, margin, y + 5)
      y += 15

      // Overview section
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(50, 50, 50)
      doc.text('Overview', margin, y)
      y += 8

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(60, 60, 60)
      const overviewItems = [
        `Total Notes: ${data.overview.totalNotes}`,
        `AI Summaries: ${data.overview.totalSummaries}`,
        `Quizzes Generated: ${data.overview.totalQuizzes}`,
        `Study Plans: ${data.overview.totalStudyPlans}`,
        `Chat Conversations: ${data.overview.totalChatSessions}`,
        `Study Hours: ${data.overview.totalStudyHours}`,
        `Average Quiz Score: ${data.overview.averageQuizScore}%`,
        `Productivity Score: ${data.overview.weeklyProductivityScore}%`,
      ]
      for (const item of overviewItems) {
        doc.text(`• ${item}`, margin + 3, y)
        y += 6
      }
      y += 8

      // Gamification section
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.text('Gamification', margin, y)
      y += 8
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(60, 60, 60)
      const g = data.gamification
      const badgeCount = g.badges.filter((b) => b.unlocked).length
      const gamificationItems = [
        `Level: ${g.level}`,
        `XP: ${g.currentXp} / ${g.xpToNextLevel}`,
        `Current Streak: ${g.currentStreak} days`,
        `Longest Streak: ${g.longestStreak} days`,
        `Badges Earned: ${badgeCount}/${g.badges.length}`,
      ]
      for (const item of gamificationItems) {
        doc.text(`• ${item}`, margin + 3, y)
        y += 6
      }
      y += 8

      // AI Insights section
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.text('AI Insights', margin, y)
      y += 8
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(60, 60, 60)
      for (const insight of data.insights) {
        const text = `${insight.label}: ${insight.value} — ${insight.detail}`
        const lines = doc.splitTextToSize(`• ${text}`, pageWidth - margin * 2 - 6)
        doc.text(lines, margin + 3, y)
        y += lines.length * 5 + 2
      }

      // Page numbers
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(180, 180, 180)
        doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, 290, { align: 'center' })
        doc.text('StudyMate AI Analytics', margin, 290)
      }

      doc.save(`StudyMate_AI_Analytics_${new Date().toISOString().split('T')[0]}.pdf`)
      toast.success('Analytics PDF downloaded!')
    } catch (err) {
      toast.error('Failed to export PDF')
      console.error(err)
    } finally {
      setExporting(false)
      setIsOpen(false)
    }
  }

  const handleExportCsv = () => {
    try {
      setExporting(true)
      const rows: string[] = ['Category,Metric,Value']

      // Overview
      rows.push(`Overview,Total Notes,${data.overview.totalNotes}`)
      rows.push(`Overview,Total Summaries,${data.overview.totalSummaries}`)
      rows.push(`Overview,Total Quizzes,${data.overview.totalQuizzes}`)
      rows.push(`Overview,Study Plans,${data.overview.totalStudyPlans}`)
      rows.push(`Overview,Chat Conversations,${data.overview.totalChatSessions}`)
      rows.push(`Overview,Study Hours,${data.overview.totalStudyHours}`)
      rows.push(`Overview,Avg Quiz Score,${data.overview.averageQuizScore}`)
      rows.push(`Overview,Productivity Score,${data.overview.weeklyProductivityScore}`)

      // Gamification
      rows.push(`Gamification,Level,${data.gamification.level}`)
      rows.push(`Gamification,XP,${data.gamification.currentXp}`)
      rows.push(`Gamification,Current Streak,${data.gamification.currentStreak}`)
      rows.push(`Gamification,Longest Streak,${data.gamification.longestStreak}`)

      // Study Hours
      for (const d of data.studyHours) {
        rows.push(`Study Hours,${d.date},${d.hours}`)
      }

      // Quiz Scores
      for (const d of data.quizScores) {
        rows.push(`Quiz Scores,${d.date},${d.percentage}`)
      }

      const csv = rows.join('\n')
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `StudyMate_AI_Analytics_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 5000)
      toast.success('Analytics CSV downloaded!')
    } catch {
      toast.error('Failed to export CSV')
    } finally {
      setExporting(false)
      setIsOpen(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={exporting}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-all duration-200 cursor-pointer disabled:opacity-50"
      >
        <FiDownload size={15} />
        {exporting ? 'Exporting...' : 'Export'}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 w-44 rounded-xl bg-card border border-border shadow-xl shadow-black/20 overflow-hidden animate-fade-in">
            <button
              onClick={handleExportPdf}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-muted transition-colors duration-150 cursor-pointer"
            >
              <FiFileText className="text-primary" size={16} />
              <span>Export as PDF</span>
            </button>
            <div className="h-px bg-border mx-3" />
            <button
              onClick={handleExportCsv}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-muted transition-colors duration-150 cursor-pointer"
            >
              <FiGrid className="text-blue-400" size={16} />
              <span>Export as CSV</span>
            </button>
          </div>
        </>
      )}
    </div>
  )
}