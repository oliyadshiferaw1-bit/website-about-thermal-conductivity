"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { ThermalSimulation } from "./thermal-simulation"
import { PressureSimulation } from "./pressure-simulation"

export function SimulationEnvironment() {
  const [activeTab, setActiveTab] = useState("thermal")

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border px-6 py-4 flex-shrink-0 bg-card sticky top-0 z-10 shadow-sm">
        <div className="max-w-full flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-foreground">
            Thermal <span className="text-primary">X</span>
          </Link>
          <div className="flex items-center gap-6">
            <nav className="flex gap-6">
              <Link href="/home" className="text-foreground hover:text-primary transition-colors font-medium">
                Home
              </Link>
              <Link href="/about" className="text-foreground hover:text-primary transition-colors font-medium">
                About
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col">
          <div className="border-b border-border px-6 flex-shrink-0 bg-card sticky top-[73px] z-10 shadow-sm">
            <TabsList className="bg-transparent border-none">
              <TabsTrigger
                value="thermal"
                className="text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
              >
                Thermal Simulation
              </TabsTrigger>
              <TabsTrigger
                value="pressure"
                className="text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-medium"
              >
                Pressure Simulation
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="thermal" className="m-0">
            <ThermalSimulation />
          </TabsContent>

          <TabsContent value="pressure" className="m-0">
            <PressureSimulation />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
