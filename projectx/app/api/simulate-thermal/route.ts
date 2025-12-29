import { type NextRequest, NextResponse } from "next/server"

// Material properties
const MATERIAL_PROPERTIES: Record<string, any> = {
  copper: {
    specificHeat: 385, // J/(kg·K)
    density: 8960, // kg/m³
    thermalExpansion: 16.5e-6, // 1/K
    meltingPoint: 1085, // °C
    boilingPoint: 2562, // °C
  },
  water: {
    specificHeat: 4186,
    density: 1000,
    thermalExpansion: 207e-6,
    meltingPoint: 0,
    boilingPoint: 100,
  },
  glycerin: {
    specificHeat: 2400,
    density: 1260,
    thermalExpansion: 500e-6,
    meltingPoint: 18,
    boilingPoint: 290,
  },
  pyrex: {
    specificHeat: 750,
    density: 2230,
    thermalExpansion: 3.3e-6,
    meltingPoint: 821,
    boilingPoint: 1400,
    fractureThreshold: 200, // Temperature difference for thermal stress fracture
  },
  steel: {
    specificHeat: 500,
    density: 7850,
    thermalExpansion: 12e-6,
    meltingPoint: 1370,
    boilingPoint: 2750,
  },
}

export async function POST(request: NextRequest) {
  try {
    const { material, baseTemp, thermalEnergy, fanStrength, fanPosition } = await request.json()

    const props = MATERIAL_PROPERTIES[material]
    if (!props) {
      return NextResponse.json({ error: "Invalid material" }, { status: 400 })
    }

    // Simulation parameters
    const timeSteps = 50
    const dt = 0.5 // seconds
    const mass = 1 // kg (simplified)
    const surfaceArea = 0.1 // m² (simplified)
    const convectionCoeff = 10 * (1 + fanStrength / 100) // W/(m²·K), enhanced by fan

    // Initialize temperature array for 5 points
    const temperatures = []
    const events = []

    let currentTemp = baseTemp

    for (let step = 0; step < timeSteps; step++) {
      // Calculate energy input for this step
      const energyInput = (thermalEnergy * 1000) / timeSteps // Convert kJ to J

      // Temperature increase from energy input
      const tempIncrease = energyInput / (mass * props.specificHeat)

      // Heat loss due to convection (Newton's law of cooling)
      const ambientTemp = 25
      const heatLoss = convectionCoeff * surfaceArea * (currentTemp - ambientTemp) * dt
      const tempDecrease = heatLoss / (mass * props.specificHeat)

      // Update temperature
      currentTemp = currentTemp + tempIncrease - tempDecrease

      // Simulate 5 points with slight variations (temperature gradient)
      const point1 = currentTemp * 1.1 // Hottest point
      const point2 = currentTemp * 1.05
      const point3 = currentTemp // Center
      const point4 = currentTemp * 0.95
      const point5 = currentTemp * 0.9 // Coolest point (near fan)

      temperatures.push({
        time: step * dt,
        point1,
        point2,
        point3,
        point4,
        point5,
        avgTemp: currentTemp,
      })

      // Detect critical events
      if (material === "water" && currentTemp >= props.boilingPoint && events.length === 0) {
        events.push({
          type: "boiling",
          timeIndex: step,
          temperature: currentTemp,
          description: `Water reached boiling point at ${currentTemp.toFixed(1)}°C (${(step * dt).toFixed(1)}s). Phase change from liquid to vapor occurs as molecules gain sufficient kinetic energy to overcome intermolecular forces.`,
        })
      }

      if (material === "pyrex" && point1 - point5 > props.fractureThreshold && events.length === 0) {
        events.push({
          type: "fracture",
          timeIndex: step,
          temperature: currentTemp,
          description: `Pyrex glass fractured due to thermal stress at ${(step * dt).toFixed(1)}s. Temperature gradient of ${(point1 - point5).toFixed(1)}°C exceeds material's thermal shock resistance, causing differential expansion and structural failure.`,
        })
      }

      if (currentTemp >= props.meltingPoint && material !== "water" && events.length === 0) {
        events.push({
          type: "melting",
          timeIndex: step,
          temperature: currentTemp,
          description: `${material.charAt(0).toUpperCase() + material.slice(1)} reached melting point at ${currentTemp.toFixed(1)}°C (${(step * dt).toFixed(1)}s). Crystal lattice structure breaks down as thermal energy overcomes atomic bonds.`,
        })
      }
    }

    return NextResponse.json({
      temperatures,
      events,
      finalTemp: currentTemp,
      thermalExpansion: props.thermalExpansion * (currentTemp - baseTemp),
    })
  } catch (error) {
    console.error("[v0] Thermal simulation error:", error)
    return NextResponse.json({ error: "Simulation failed" }, { status: 500 })
  }
}
