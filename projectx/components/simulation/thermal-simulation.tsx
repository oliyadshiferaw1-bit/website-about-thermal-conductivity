"use client"

import { useState, useRef, useEffect } from "react"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Canvas3DViewer } from "./canvas-3d-viewer"
import { ThermalGraphs } from "./thermal-graphs"

const MATERIALS = [
  {
    value: "copper",
    label: "Copper Rod",
    color: "#B87333",
    heatCapacity: 385,
    conductivity: 401,
    diameter: 5,
    density: 8960,
    molarMass: 63.546,
  },
  {
    value: "water",
    label: "Pure Water",
    color: "#4FC3F7",
    heatCapacity: 4186,
    conductivity: 0.6,
    diameter: 5,
    density: 1000,
    molarMass: 18.015,
  },
  {
    value: "glycerin",
    label: "Glycerin",
    color: "#FFA726",
    heatCapacity: 2400,
    conductivity: 0.29,
    diameter: 5,
    density: 1260,
    molarMass: 92.094,
  },
  {
    value: "pyrex",
    label: "Pyrex Glass",
    color: "#90A4AE",
    heatCapacity: 750,
    conductivity: 1.14,
    diameter: 5,
    density: 2230,
    molarMass: 60.08,
  },
  {
    value: "steel",
    label: "Stainless Steel",
    color: "#78909C",
    heatCapacity: 500,
    conductivity: 16,
    diameter: 5,
    density: 7850,
    molarMass: 55.845,
  },
]

export function ThermalSimulation() {
  const [material, setMaterial] = useState("copper")
  const [baseTemp, setBaseTemp] = useState(25)
  const [thermalEnergy, setThermalEnergy] = useState(0)
  const [mass, setMass] = useState(1.0)
  const [length, setLength] = useState(100)
  const [fanEnabled, setFanEnabled] = useState(false)
  const [fanStrength, setFanStrength] = useState(0)
  const [fanPosition, setFanPosition] = useState({ x: 5, y: 0 })
  const [isRunning, setIsRunning] = useState(false)
  const [simulationData, setSimulationData] = useState<any>(null)
  const [eventLog, setEventLog] = useState<string[]>([])
  const [currentTemps, setCurrentTemps] = useState<number[]>([25, 25, 25, 25, 25])
  const intervalRef = useRef<any>(null)

  const selectedMaterial = MATERIALS.find((m) => m.value === material)
  const radius = selectedMaterial ? selectedMaterial.diameter / 2 : 2.5
  const volume = Math.PI * radius * radius * length
  const moles = selectedMaterial ? (mass * 1000) / selectedMaterial.molarMass : 0

  const startSimulation = async () => {
    setIsRunning(true)
    setEventLog([])

    try {
      const response = await fetch("/api/simulate-thermal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material,
          baseTemp,
          thermalEnergy,
          mass,
          length,
          fanStrength: fanEnabled ? fanStrength : 0,
          fanPosition,
        }),
      })

      const data = await response.json()
      setSimulationData(data)

      if (data.temperatures && data.temperatures.length > 0) {
        let frameIndex = 0

        // Clear any existing interval
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }

        intervalRef.current = setInterval(() => {
          // Loop through frames continuously
          const frame = data.temperatures[frameIndex % data.temperatures.length]
          setCurrentTemps([frame.point1, frame.point2, frame.point3, frame.point4, frame.point5])
          frameIndex++

          // Keep looping - don't clear the interval
        }, 100)
      }

      if (data.events && data.events.length > 0) {
        setEventLog(data.events.map((e: any) => e.description))
      }
    } catch (error) {
      console.error("Simulation error:", error)
    }
  }

  const resetSimulation = () => {
    setIsRunning(false)
    setSimulationData(null)
    setEventLog([])
    setThermalEnergy(0)
    setFanStrength(0)
    setFanEnabled(false)
    setCurrentTemps([25, 25, 25, 25, 25])
    setMass(1.0)
    setLength(100)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  return (
    <div className="min-h-screen w-full bg-background py-6">
      <div className="container mx-auto px-4 max-w-[1800px] space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,25%)_1fr] gap-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-4 h-fit shadow-sm">
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Material Selection</Label>
              <Select value={material} onValueChange={setMaterial}>
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIALS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground font-medium">Base Temperature (°C)</Label>
              <Input
                type="number"
                value={baseTemp}
                onChange={(e) => setBaseTemp(Number(e.target.value))}
                className="bg-background border-border text-foreground"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-medium">
                Thermal Energy Input: <span className="text-primary font-semibold">{thermalEnergy} kJ</span>
              </Label>
              <div className="px-2 py-2 bg-background/50 rounded border border-border/50">
                <Slider
                  value={[thermalEnergy]}
                  onValueChange={(v) => setThermalEnergy(v[0])}
                  max={5}
                  step={0.1}
                  className="py-2"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-medium">
                Mass: <span className="text-primary font-semibold">{mass.toFixed(2)} kg</span>
              </Label>
              <div className="px-2 py-2 bg-background/50 rounded border border-border/50">
                <Slider
                  value={[mass]}
                  onValueChange={(v) => setMass(v[0])}
                  min={0.1}
                  max={5}
                  step={0.1}
                  className="py-2"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-foreground font-medium">
                Length (Height): <span className="text-primary font-semibold">{length} cm</span>
              </Label>
              <div className="px-2 py-2 bg-background/50 rounded border border-border/50">
                <Slider
                  value={[length]}
                  onValueChange={(v) => setLength(v[0])}
                  min={20}
                  max={200}
                  step={10}
                  className="py-2"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-foreground font-medium">Enable Cooling Fan</Label>
                <Switch checked={fanEnabled} onCheckedChange={setFanEnabled} />
              </div>
            </div>

            {fanEnabled && (
              <div className="space-y-3">
                <Label className="text-foreground font-medium">
                  Fan Strength: <span className="text-primary font-semibold">{fanStrength}%</span>
                </Label>
                <div className="px-2 py-2 bg-background/50 rounded border border-border/50">
                  <Slider
                    value={[fanStrength]}
                    onValueChange={(v) => setFanStrength(v[0])}
                    max={100}
                    step={5}
                    className="py-2"
                  />
                </div>
              </div>
            )}

            {isRunning && (
              <div className="space-y-2 pt-2 border-t border-border">
                <Label className="text-primary font-semibold">Real-Time Temperature Readings</Label>
                <div className="space-y-1 text-sm">
                  {currentTemps.map((temp, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between bg-background/80 border border-border rounded px-3 py-2"
                    >
                      <span className="font-semibold text-foreground">Point {idx + 1}:</span>
                      <span className="font-mono text-primary font-bold">{temp.toFixed(2)}°C</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                onClick={startSimulation}
                disabled={isRunning}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
              >
                {isRunning ? "Running..." : "Start Simulation"}
              </Button>
              <Button
                onClick={resetSimulation}
                variant="outline"
                className="flex-1 border-border bg-background text-foreground hover:bg-accent font-medium"
              >
                Reset
              </Button>
            </div>

            {eventLog.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-border">
                <Label className="text-primary font-semibold">Critical Events Detected</Label>
                <div className="space-y-2 text-sm">
                  {eventLog.map((event, i) => (
                    <div key={i} className="bg-primary/10 border border-primary/30 rounded p-3 text-foreground">
                      {event}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="bg-card border border-border rounded-lg shadow-sm overflow-hidden"
            style={{ minHeight: "600px" }}
          >
            <Canvas3DViewer
              material={material}
              simulationData={simulationData}
              fanPosition={fanEnabled ? fanPosition : undefined}
              fanEnabled={fanEnabled}
              onFanPositionChange={setFanPosition}
              currentTemps={currentTemps}
              mass={mass}
              length={length}
              fanSpeed={fanStrength}
            />
          </div>
        </div>

        <div className="max-w-[1800px] mx-auto space-y-6">
          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-foreground mb-4">Graphical Analysis</h3>
            <div className="bg-background rounded-lg border border-border p-4">
              <ThermalGraphs simulationData={simulationData} />
            </div>
          </div>

          {selectedMaterial && (
            <div className="bg-card border border-border rounded-lg p-6 space-y-4 shadow-sm">
              <h3 className="text-xl font-semibold text-foreground">Material Properties & Formulas</h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-primary text-lg">Material: {selectedMaterial.label}</h4>
                  <div className="space-y-2 text-sm bg-background rounded-lg border border-border p-4">
                    <div className="flex justify-between py-1">
                      <span className="font-medium text-foreground">Specific Heat Capacity:</span>
                      <span className="font-mono text-primary font-semibold">
                        {selectedMaterial.heatCapacity} J/(kg·K)
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Thermal Conductivity:</span>
                      <span className="font-mono text-primary font-semibold">
                        {selectedMaterial.conductivity} W/(m·K)
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Mass:</span>
                      <span className="font-mono text-primary font-semibold">{mass.toFixed(2)} kg</span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Length (Height):</span>
                      <span className="font-mono text-primary font-semibold">{length} cm</span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Diameter:</span>
                      <span className="font-mono text-primary font-semibold">{selectedMaterial.diameter} cm</span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Volume:</span>
                      <span className="font-mono text-primary font-semibold">{volume.toFixed(1)} cm³</span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Density:</span>
                      <span className="font-mono text-primary font-semibold">{selectedMaterial.density} kg/m³</span>
                    </div>
                    <div className="flex justify-between py-1 border-t border-border">
                      <span className="font-medium text-foreground">Amount of Substance:</span>
                      <span className="font-mono text-primary font-semibold">{moles.toFixed(2)} mol</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-primary text-lg">Key Formulas Used</h4>
                  <div className="space-y-3 bg-background rounded-lg border border-border p-4">
                    <div className="space-y-1">
                      <div className="font-mono text-base text-foreground font-semibold">Q = m × c × ΔT</div>
                      <div className="text-xs text-muted-foreground">Heat transfer equation</div>
                    </div>
                    <div className="space-y-1 pt-2 border-t border-border">
                      <div className="font-mono text-base text-foreground font-semibold">q = -k × A × (dT/dx)</div>
                      <div className="text-xs text-muted-foreground">Fourier's law of heat conduction</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Where:</strong> Q = heat energy (Joules), m = mass (kg), c =
                  specific heat capacity (J/(kg·K)), ΔT = temperature change (Kelvin), q = heat flux (W/m²), k = thermal
                  conductivity (W/(m·K)), A = cross-sectional area (m²), dT/dx = temperature gradient.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
