import { type NextRequest, NextResponse } from "next/server"
import { spawn } from "child_process"
import path from "path"

export async function POST(request: NextRequest) {
  try {
    const { material, temperature, pressure, mass, length } = await request.json()

    const pythonScript = path.join(process.cwd(), "scripts", "physics_engine_cli.py")

    // CLI expects: mode, material, energy/pressure, fan_strength, pressure, base_temp, mass, length
    const result = await new Promise<string>((resolve, reject) => {
      const python = spawn("python3", [
        pythonScript,
        "pressure",
        material,
        pressure.toString(), // energy/pressure parameter (kept for backward compatibility)
        "0", // fan_strength (not used in pressure mode)
        pressure.toString(), // pressure parameter
        temperature.toString(), // base_temp parameter
        mass.toString(), // mass parameter
        length.toString(), // length parameter
      ])

      let dataString = ""
      let errorString = ""

      python.stdout.on("data", (data) => {
        dataString += data.toString()
      })

      python.stderr.on("data", (data) => {
        errorString += data.toString()
      })

      python.on("close", (code) => {
        if (code !== 0) {
          console.error("[v0] Python error:", errorString)
          reject(new Error(`Python process exited with code ${code}: ${errorString}`))
        } else {
          resolve(dataString)
        }
      })
    })

    const data = JSON.parse(result)

    const pressureTimeSteps = data.pressure_history.map((p: number, i: number) => ({
      time: i * 0.5,
      pressure: p,
      volume: data.volume_history[i],
      stress: data.stress_history[i],
    }))

    return NextResponse.json({
      pressureData: pressureTimeSteps,
      events: data.events,
      deformation: data.deformation_ratio,
      volumeChange: ((data.deformation_ratio - 1) * 100).toFixed(2),
      finalVolume: data.final_volume,
      stress: data.stress,
      ruptured: data.ruptured,
      thermalExpansion: data.thermal_expansion,
    })
  } catch (error) {
    console.error("[v0] Pressure simulation error:", error)
    return NextResponse.json(
      {
        error: "Simulation failed",
        pressureData: [],
        events: [{ type: "error", description: "Failed to run simulation. Please try again." }],
      },
      { status: 500 },
    )
  }
}
