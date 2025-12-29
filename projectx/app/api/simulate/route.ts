import { type NextRequest, NextResponse } from "next/server"
import { spawn } from "child_process"
import path from "path"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { mode, material, thermalEnergy, fanStrength, pressure, baseTemp } = body

    if (!mode || !material) {
      return NextResponse.json({ error: "Missing required parameters: mode and material" }, { status: 400 })
    }

    const pythonScript = path.join(process.cwd(), "scripts", "physics_engine.py")

    return new Promise((resolve) => {
      const python = spawn("python3", [
        pythonScript,
        mode,
        material,
        thermalEnergy?.toString() || "100",
        fanStrength?.toString() || "0",
        pressure?.toString() || "1",
        baseTemp?.toString() || "25",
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
          resolve(NextResponse.json({ error: "Physics simulation failed", details: errorString }, { status: 500 }))
        } else {
          try {
            const result = JSON.parse(dataString)
            resolve(NextResponse.json(result))
          } catch (e) {
            console.error("[v0] JSON parse error:", e)
            resolve(NextResponse.json({ error: "Invalid simulation output", details: dataString }, { status: 500 }))
          }
        }
      })
    })
  } catch (error) {
    console.error("[v0] API error:", error)
    return NextResponse.json({ error: "Internal server error", details: String(error) }, { status: 500 })
  }
}
