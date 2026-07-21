import AppLogo from './AppLogo'

export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <div className="flex min-h-screen items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-3xl border border-border/70 bg-card/80 px-8 py-10 text-center shadow-2xl shadow-black/10 backdrop-blur-xl">
          <div className="flex justify-center">
            <AppLogo compact={false} showText={false} className="scale-110" />
          </div>

          <div className="mt-6">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">StudyMate AI</h1>
            <p className="mt-2 text-sm text-foreground/60">Preparing your learning workspace...</p>
          </div>

          <div className="mt-8 flex justify-center">
            <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-foreground/50">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary/70 [animation-delay:120ms]" />
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary/40 [animation-delay:240ms]" />
          </div>
        </div>
      </div>
    </div>
  )
}
