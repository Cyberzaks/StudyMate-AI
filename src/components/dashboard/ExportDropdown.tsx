/**
 * StudyMate AI — Export Dropdown Component
 *
 * A professional dropdown menu for exporting study plans in multiple formats.
 */

import { useState, useRef, useEffect } from 'react'
import {
  FiDownload,
  FiFileText,
  FiFile,
  FiPrinter,
  FiChevronDown,
  FiCheck,
} from 'react-icons/fi'
import { PiFilePdfDuotone } from 'react-icons/pi'
import toast from 'react-hot-toast'
import type { GeneratedPlan } from '../../services/plannerService'
import {
  exportAsPdf,
  exportAsDocx,
  exportAsMarkdown,
  printPlan,
} from '../../services/exportService'

interface ExportDropdownProps {
  plan: GeneratedPlan
  progress: Record<number, boolean>
  userName?: string
  /** Disable the dropdown while an export is in progress */
  disabled?: boolean
}

type ExportFormat = 'pdf' | 'docx' | 'markdown' | 'print'

export default function ExportDropdown({
  plan,
  progress,
  userName,
  disabled = false,
}: ExportDropdownProps) {
  const [open, setOpen] = useState(false)
  const [exporting, setExporting] = useState<ExportFormat | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close on Escape
  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const handleExport = async (format: ExportFormat) => {
    setExporting(format)
    setOpen(false)

    try {
      switch (format) {
        case 'pdf':
          await exportAsPdf(plan, progress, userName)
          break
        case 'docx':
          await exportAsDocx(plan, progress, userName)
          break
        case 'markdown':
          exportAsMarkdown(plan, progress)
          break
        case 'print':
          printPlan()
          break
      }
    } catch (err) {
      console.error(`Export (${format}) failed:`, err)
      toast.error(`Failed to export as ${format.toUpperCase()}. Please try again.`)
    } finally {
      setExporting(null)
    }
  }

  const options: { format: ExportFormat; label: string; icon: React.ReactNode; description: string }[] = [
    {
      format: 'pdf',
      label: 'PDF',
      icon: <PiFilePdfDuotone size={18} className="text-red-400" />,
      description: 'Professional PDF document',
    },
    {
      format: 'docx',
      label: 'Word (.docx)',
      icon: <FiFileText size={18} className="text-blue-400" />,
      description: 'Editable Word document',
    },
    {
      format: 'markdown',
      label: 'Markdown',
      icon: <FiFile size={18} className="text-amber-400" />,
      description: 'Plain text with formatting',
    },
    {
      format: 'print',
      label: 'Print',
      icon: <FiPrinter size={18} className="text-foreground/60" />,
      description: 'Print or save as PDF',
    },
  ]

  return (
    <div ref={dropdownRef} className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(!open)}
        disabled={disabled || exporting !== null}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
          exporting !== null
            ? 'bg-primary/15 text-primary'
            : 'bg-accent/15 text-accent hover:bg-accent/25'
        } disabled:opacity-40`}
        title="Export study plan"
        aria-haspopup="true"
        aria-expanded={open}
      >
        {exporting !== null ? (
          <>
            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            {exporting === 'pdf' ? 'PDF…' : exporting === 'docx' ? 'Word…' : 'Export…'}
          </>
        ) : (
          <>
            <FiDownload size={14} />
            Export
            <FiChevronDown
              size={12}
              className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            />
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-56 rounded-xl bg-card border border-border shadow-xl shadow-black/20 overflow-hidden z-50 animate-fade-in"
          role="menu"
        >
          <div className="py-1">
            {options.map(({ format, label, icon, description }) => (
              <button
                key={format}
                onClick={() => handleExport(format)}
                disabled={exporting !== null}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-all duration-150 disabled:opacity-30 cursor-pointer group"
                role="menuitem"
              >
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-card transition-colors duration-150">
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-foreground/40 truncate">{description}</p>
                </div>
                {exporting === format && (
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
                )}
              </button>
            ))}
          </div>

          {/* Footer hint */}
          <div className="px-4 py-2 border-t border-border bg-muted/50">
            <p className="text-[10px] text-foreground/30 text-center">
              {exporting !== null ? 'Generating export…' : 'Select a format'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}