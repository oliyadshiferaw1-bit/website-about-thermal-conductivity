"use client"

import { useEffect, useRef, useState } from "react"

interface ThermalGraphsProps {
  simulationData: any
}

export function ThermalGraphs({ simulationData }: ThermalGraphsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentDataIndex, setCurrentDataIndex] = useState(0)
  const intervalRef = useRef<any>(null)

  useEffect(() => {
    if (simulationData?.temperatures && simulationData.temperatures.length > 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }

      setCurrentDataIndex(0)

      intervalRef.current = setInterval(() => {
        setCurrentDataIndex((prevIndex) => {
          return (prevIndex + 1) % simulationData.temperatures.length
        })
      }, 150)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [simulationData])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    ctx.scale(dpr, dpr)

    const width = rect.width
    const height = rect.height

    ctx.clearRect(0, 0, width, height)

    // Clear with theme-aware background
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--background") || "#ffffff"
    ctx.fillRect(0, 0, width, height)

    if (!simulationData?.temperatures || simulationData.temperatures.length === 0) {
      const textColor = getComputedStyle(document.documentElement).getPropertyValue("--foreground") || "#333"
      ctx.fillStyle = textColor
      ctx.font = "16px 'Inter', sans-serif"
      ctx.textAlign = "center"
      ctx.fillText("Temperature vs Time Analysis", width / 2, height / 2 - 20)
      ctx.font = "13px 'Inter', sans-serif"
      ctx.fillStyle = textColor
      ctx.fillText("Click 'Start Simulation' to view real-time graphical data", width / 2, height / 2 + 10)
      return
    }

    const allData = simulationData.temperatures
    const data = allData.slice(0, currentDataIndex + 1)

    const padding = 50
    const graphWidth = width - padding * 2
    const graphHeight = height - padding * 2

    const textColor = getComputedStyle(document.documentElement).getPropertyValue("--foreground") || "#333"
    const gridColor = getComputedStyle(document.documentElement).getPropertyValue("--border") || "#ddd"

    // Draw axes
    ctx.strokeStyle = textColor
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()

    // Labels
    ctx.fillStyle = textColor
    ctx.font = "bold 13px 'Inter', sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("Time (seconds)", width / 2, height - 15)

    ctx.save()
    ctx.translate(15, height / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText("Temperature (°C)", 0, 0)
    ctx.restore()

    // Calculate temperature range
    const maxTemp = Math.max(...data.map((d: any) => Math.max(d.point1, d.point2, d.point3, d.point4, d.point5)))
    const minTemp = Math.min(...data.map((d: any) => Math.min(d.point1, d.point2, d.point3, d.point4, d.point5)))
    const tempRange = Math.max(maxTemp - minTemp, 10)

    // Draw grid lines
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 1
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(width - padding, y)
      ctx.stroke()

      const temp = maxTemp - (tempRange * i) / 5
      ctx.fillStyle = textColor
      ctx.font = "11px 'Inter', sans-serif"
      ctx.textAlign = "right"
      ctx.fillText(temp.toFixed(1) + "°", padding - 10, y + 4)
    }

    // Draw lines for each point
    const colors = ["#2196F3", "#4CAF50", "#FFC107", "#FF9800", "#F44336"]
    const pointKeys = ["point1", "point2", "point3", "point4", "point5"]

    pointKeys.forEach((key, idx) => {
      ctx.strokeStyle = colors[idx]
      ctx.lineWidth = 2.5
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.beginPath()

      data.forEach((d: any, i: number) => {
        const x = padding + (graphWidth / Math.max(allData.length - 1, 1)) * i
        const temp = d[key]
        const y = height - padding - ((temp - minTemp) / tempRange) * graphHeight

        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })

      ctx.stroke()

      // Legend
      ctx.fillStyle = colors[idx]
      ctx.fillRect(width - 110, 30 + idx * 22, 18, 12)
      ctx.strokeStyle = textColor
      ctx.lineWidth = 1
      ctx.strokeRect(width - 110, 30 + idx * 22, 18, 12)

      ctx.fillStyle = textColor
      ctx.font = "bold 11px 'Inter', sans-serif"
      ctx.textAlign = "left"
      ctx.fillText(`Point ${idx + 1}`, width - 88, 38 + idx * 22)
    })
  }, [simulationData, currentDataIndex])

  return (
    <div className="w-full h-80 bg-card dark:bg-card rounded-lg border border-border">
      <canvas ref={canvasRef} className="w-full h-full" style={{ width: "100%", height: "100%" }} />
    </div>
  )
}
