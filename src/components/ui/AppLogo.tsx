import { APP_NAME } from '../../constants/config'

interface AppLogoProps {
  className?: string
  compact?: boolean
  showText?: boolean
}

export default function AppLogo({ className = '', compact = false, showText = true }: AppLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`.trim()}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/15 shadow-sm ring-1 ring-primary/10">
        <img
          src="/logo.png"
          alt="StudyMate AI logo"
          className="h-6 w-6 object-contain"
        />
      </div>
      {showText && !compact && (
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight text-foreground">{APP_NAME}</p>
          <p className="text-[11px] text-foreground/50">Smart Learning Partner</p>
        </div>
      )}
      {showText && compact && <span className="text-sm font-semibold tracking-tight text-foreground">{APP_NAME}</span>}
    </div>
  )
}
