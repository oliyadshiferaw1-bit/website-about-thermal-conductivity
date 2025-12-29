import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            Thermal <span className="text-primary">X</span>
          </Link>
          <div className="flex items-center gap-6">
            <nav className="flex gap-6">
              <Link href="/simulation" className="hover:text-primary transition-colors">
                Simulation
              </Link>
              <Link href="/about" className="hover:text-primary transition-colors">
                About
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl font-bold leading-tight text-balance">Interactive Physics Simulation Platform</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Explore thermal effects, pressure dynamics, and airflow interactions on real-world materials using
              accurate physical principles. An educational tool designed for physics, engineering, and research
              demonstrations.
            </p>
            <div className="flex gap-4">
              <Link href="/simulation">
                <Button size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground">
                  Launch Simulation
                </Button>
              </Link>
            </div>
          </div>

          <div className="bg-card rounded-lg p-8 space-y-4">
            <h2 className="text-2xl font-semibold mb-6">Features</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <p>Real-time 3D thermal visualization with color-coded temperature mapping</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <p>Pressure deformation modeling with accurate material responses</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <p>Interactive airflow system with forced convection effects</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <p>Automatic detection of critical physical events with scientific explanations</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                <p>Live graphical analysis synchronized with 3D simulation</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
