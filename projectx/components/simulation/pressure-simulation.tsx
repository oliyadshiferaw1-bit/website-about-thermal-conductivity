"use client"

import { useState } from "react"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Canvas3DViewer } from "./canvas-3d-viewer"

const MATERIALS = [
  { value: "copper", label: "Copper Rod" },
  { value: "water", label: "Pure Water" },
  { value: "glycerin", label: "Glycerin" },
  { value: "pyrex", label: "Pyrex Glass" },
  { value: "steel", label: "Stainless Steel" },
]

const MATERIAL_PROPERTIES: Record<
  string,
  { density: number; bulkModulus: number; yieldStrength: number; molarMass: number }
> = {
  copper: { density: 8960, bulkModulus: 140, yieldStrength: 220, molarMass: 63.546 },
  water: { density: 1000, bulkModulus: 2.2, yieldStrength: 0, molarMass: 18.015 },
  glycerin: { density: 1260, bulkModulus: 4.35, yieldStrength: 0, molarMass: 92.094 },
  pyrex: { density: 2230, bulkModulus: 37, yieldStrength: 50, molarMass: 60.08 },
  steel: { density: 7850, bulkModulus: 160, yieldStrength: 250, molarMass: 55.845 },
}

export function PressureSimulation() {
  const [material, setMaterial] = useState("water")
  const [temperature, setTemperature] = useState(25)
  const [mass, setMass] = useState(1)
  const [length, setLength] = useState(100)
  const [pressure, setPressure] = useState(1)
  const [isRunning, setIsRunning] = useState(false)
  const [simulationData, setSimulationData] = useState<any>(null)
  const [eventLog, setEventLog] = useState<string[]>([])

  const startSimulation = async () => {
    setIsRunning(true)
    setEventLog([])

    try {
      const response = await fetch("/api/simulate-pressure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material,
          temperature,
          pressure,
          mass,
          length,
        }),
      })

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`)
      }

      const data = await response.json()
      setSimulationData(data)

      if (data.events && data.events.length > 0) {
        setEventLog(data.events.map((e: any) => e.description))
      }
    } catch (error) {
      console.error("Pressure simulation error:", error)
      setEventLog(["Error: Failed to run simulation. Please try again."])
    } finally {
      setIsRunning(false)
    }
  }

  const resetSimulation = () => {
    setIsRunning(false)
    setSimulationData(null)
    setEventLog([])
    setPressure(1)
    setTemperature(25)
    setMass(1)
    setLength(100)
  }

  const props = MATERIAL_PROPERTIES[material]
  const diameter = 5
  const volume = (Math.PI * Math.pow(diameter / 2, 2) * length).toFixed(2)
  const moles = (mass / props.molarMass).toFixed(3)

  const calculatePressureChanges = () => {
    if (!simulationData) {
      // Before simulation starts, show theoretical predictions
      const R = 8.314 // Gas constant
      const tempK = temperature + 273.15
      const volM3 = Number.parseFloat(volume) / 1e6 // Convert cm³ to m³
      const idealPressure = (Number.parseFloat(moles) * R * tempK) / volM3 / 101325 // Convert to atm

      const thermalExpansion = ((temperature - 25) * 0.0002 * Number.parseFloat(volume)).toFixed(2)
      const stressApplied = (pressure * 101.325).toFixed(2) // Convert to kPa

      return {
        status: "Ready to simulate",
        currentPressure: pressure.toFixed(2),
        predictedPressure: idealPressure.toFixed(2),
        thermalExpansion: thermalExpansion,
        appliedStress: stressApplied,
        volumeChange: thermalExpansion,
        description: `At ${temperature}°C with ${pressure} atm applied pressure, the ${material} cylinder is expected to experience thermal expansion of approximately ${thermalExpansion} cm³. The material will be subjected to ${stressApplied} kPa of stress.`,
      }
    } else {
      // After simulation, show actual results
      const pressureData = simulationData.pressureData || []
      const lastData = pressureData[pressureData.length - 1] || {}
      const firstData = pressureData[0] || {}

      const pressureChange = (((lastData.pressure - firstData.pressure) / firstData.pressure) * 100).toFixed(2)
      const volumeChange = (((lastData.volume - firstData.volume) / firstData.volume) * 100).toFixed(2)
      const stressChange = (lastData.stress - firstData.stress).toFixed(2)

      return {
        status: "Simulation Complete",
        currentPressure: lastData.pressure?.toFixed(2) || "N/A",
        pressureChange: pressureChange,
        volumeChange: volumeChange,
        stressChange: stressChange,
        maxStress: Math.max(...pressureData.map((d: any) => d.stress || 0)).toFixed(2),
        description: `The simulation shows a ${pressureChange > 0 ? "increase" : "decrease"} in pressure of ${Math.abs(Number.parseFloat(pressureChange))}%. The volume changed by ${volumeChange}%, and the material experienced a maximum stress of ${Math.max(...pressureData.map((d: any) => d.stress || 0)).toFixed(2)} MPa. ${lastData.stress > props.yieldStrength ? "⚠️ Material yield strength exceeded!" : "✓ Material remained within safe limits."}`,
      }
    }
  }

  const pressureInfo = calculatePressureChanges()

  return (
    <div className="min-h-screen w-full bg-background py-6">
      <div className="container mx-auto px-4 max-w-[1800px] space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,25%)_1fr] gap-6">
          {/* Control Panel */}
          <div className="bg-card border border-border rounded-lg p-6 space-y-6 h-fit">
            <div className="space-y-2">
              <Label className="text-foreground">Material Selection</Label>
              <Select value={material} onValueChange={setMaterial} disabled={isRunning}>
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {MATERIALS.map((m) => (
                    <SelectItem key={m.value} value={m.value} className="text-foreground">
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">Temperature: {temperature.toFixed(1)}°C</Label>
              <Slider
                value={[temperature]}
                onValueChange={(v) => setTemperature(v[0])}
                min={-50}
                max={500}
                step={1}
                className="py-4"
                disabled={isRunning}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">Pressure: {pressure.toFixed(2)} atm</Label>
              <Slider
                value={[pressure]}
                onValueChange={(v) => setPressure(v[0])}
                min={0.1}
                max={20}
                step={0.1}
                className="py-4"
                disabled={isRunning}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">Mass: {mass.toFixed(2)} kg</Label>
              <Slider
                value={[mass]}
                onValueChange={(v) => setMass(v[0])}
                min={0.1}
                max={5}
                step={0.1}
                className="py-4"
                disabled={isRunning}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">Length: {length.toFixed(0)} cm</Label>
              <Slider
                value={[length]}
                onValueChange={(v) => setLength(v[0])}
                min={50}
                max={200}
                step={10}
                className="py-4"
                disabled={isRunning}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={startSimulation}
                disabled={isRunning}
                className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground"
              >
                {isRunning ? "Simulating..." : "Start Simulation"}
              </Button>
              <Button onClick={resetSimulation} variant="outline" className="flex-1 border-border bg-transparent">
                Reset
              </Button>
            </div>

            {eventLog.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-border">
                <Label className="text-primary">Critical Events</Label>
                <div className="space-y-2 text-sm">
                  {eventLog.map((event, i) => (
                    <div key={i} className="bg-primary/10 border border-primary/30 rounded p-2 text-foreground">
                      {event}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3D Viewer - percentage-based height */}
          <div className="bg-card border border-border rounded-lg overflow-hidden" style={{ minHeight: "600px" }}>
            <Canvas3DViewer
              material={material}
              simulationData={simulationData}
              isPressureMode={true}
              mass={mass}
              length={length}
              temperature={temperature}
              pressure={pressure}
            />
          </div>
        </div>

        <div className="w-full max-w-[1800px] mx-auto space-y-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Current Pressure Analysis</h3>
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4 border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Status:</span>
                  <span className="text-sm font-semibold text-primary">{pressureInfo.status}</span>
                </div>
                <p className="text-sm text-foreground leading-relaxed">{pressureInfo.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-muted/30 rounded-lg p-4 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">Current Pressure</div>
                  <div className="text-2xl font-bold text-foreground">{pressureInfo.currentPressure}</div>
                  <div className="text-xs text-muted-foreground">atm</div>
                </div>

                {simulationData ? (
                  <>
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Pressure Change</div>
                      <div className="text-2xl font-bold text-foreground">{pressureInfo.pressureChange}%</div>
                      <div className="text-xs text-muted-foreground">from initial</div>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Max Stress</div>
                      <div className="text-2xl font-bold text-foreground">{pressureInfo.maxStress}</div>
                      <div className="text-xs text-muted-foreground">MPa</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Thermal Expansion</div>
                      <div className="text-2xl font-bold text-foreground">{pressureInfo.thermalExpansion}</div>
                      <div className="text-xs text-muted-foreground">cm³</div>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Applied Stress</div>
                      <div className="text-2xl font-bold text-foreground">{pressureInfo.appliedStress}</div>
                      <div className="text-xs text-muted-foreground">kPa</div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Material Properties & Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p className="text-foreground">
                  <strong>Mass:</strong> {mass.toFixed(2)} kg
                </p>
                <p className="text-foreground">
                  <strong>Length:</strong> {length.toFixed(0)} cm
                </p>
                <p className="text-foreground">
                  <strong>Diameter:</strong> {diameter} cm
                </p>
                <p className="text-foreground">
                  <strong>Volume:</strong> {volume} cm³
                </p>
                <p className="text-foreground">
                  <strong>Density:</strong> {props.density} kg/m³
                </p>
                <p className="text-foreground">
                  <strong>Moles:</strong> {moles} mol
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-foreground">
                  <strong>Bulk Modulus:</strong> {props.bulkModulus} GPa
                </p>
                <p className="text-foreground">
                  <strong>Yield Strength:</strong> {props.yieldStrength} MPa
                </p>
                <p className="text-foreground">
                  <strong>Temperature:</strong> {temperature}°C
                </p>
                <p className="text-foreground">
                  <strong>Applied Pressure:</strong> {pressure.toFixed(2)} atm ({(pressure * 101.325).toFixed(2)} kPa)
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border">
              <h4 className="font-semibold mb-2 text-foreground">Key Formulas Used</h4>
              <div className="space-y-2 text-sm text-foreground">
                <p>
                  <strong>Ideal Gas Law (for gases/liquids):</strong> PV = nRT
                </p>
                <p>
                  <strong>Bulk Modulus:</strong> ΔV/V₀ = -ΔP/K
                </p>
                <p>
                  <strong>Thermal Expansion:</strong> ΔV = V₀ × β × ΔT
                </p>
                <p>
                  <strong>Stress:</strong> σ = F/A = P
                </p>
                <p>
                  <strong>Rupture Condition:</strong> σ {">"} σ_yield (Yield Strength)
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
