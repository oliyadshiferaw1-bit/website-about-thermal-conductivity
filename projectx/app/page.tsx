import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="max-w-4xl text-center space-y-8">
        <h1 className="text-8xl md:text-9xl font-bold tracking-tight leading-none">
          Thermal <span className="text-primary">X</span>
        </h1>
        <p className="text-2xl md:text-3xl text-muted-foreground font-light tracking-wide">
          Thermal conductivity effects
        </p>
        <Link href="/home">
          <Button size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground px-12 py-8 text-xl mt-8">
            Get Started
          </Button>
        </Link>
      </div>
      <footer className="absolute bottom-4 text-muted-foreground">2025GC</footer>
    </div>
  )
}
