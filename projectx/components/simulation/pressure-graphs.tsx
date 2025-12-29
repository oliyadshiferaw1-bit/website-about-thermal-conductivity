"use client"

import { useEffect, useRef, useState } from "react"

interface PressureGraphsProps {
  simulationData: any
}

export function PressureGraphs({ simulationData }: PressureGraphsProps) {
  const canvasRef1 = useRef<HTMLCanvasElement>(null)
  const canvasRef2 = useRef<HTMLCanvasElement>(null)
  const canvasRef3 = useRef<HTMLCanvasElement>(null)
  const [currentDataIndex, setCurrentDataIndex] = useState(0)
  const intervalRef = useRef<any>(null)

  useEffect(() => {
    if (simulationData?.pressureData && simulationData.pressureData.length > 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }

      setCurrentDataIndex(0)

      intervalRef.current = setInterval(() => {
        setCurrentDataIndex((prevIndex) => {
          return (prevIndex + 1) % simulationData.pressureData.length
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
    drawGraph(canvasRef1.current, "Pressure vs Time", "Time (s)", "Pressure (atm)", "pressure")
    drawGraph(canvasRef2.current, "Volume vs Time", "Time (s)", "Volume (L)", "volume")
    drawGraph(canvasRef3.current, "Stress vs Time", "Time (s)", "Stress (MPa)", "stress")
  }, [simulationData, currentDataIndex])

  const drawGraph = (
    canvas: HTMLCanvasElement | null,
    title: string,
    xLabel: string,
    yLabel: string,
    dataKey: string,
  ) => {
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

    const bgColor = getComputedStyle(document.documentElement).getPropertyValue("--card") || "#ffffff"
    const textColor = getComputedStyle(document.documentElement).getPropertyValue("--foreground") || "#1a1a1a"
    const gridColor = getComputedStyle(document.documentElement).getPropertyValue("--border") || "#e0e0e0"
    const lineColor = "#7A0909"

    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, width, height)

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.textRendering = "optimizeLegibility" as any

    if (!simulationData?.pressureData || simulationData.pressureData.length === 0) {
      ctx.fillStyle = textColor
      ctx.font = "bold 15px 'Inter', sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(title, width / 2, height / 2 - 20)
      ctx.font = "13px 'Inter', sans-serif"
      ctx.fillText("Start simulation to view data", width / 2, height / 2 + 10)
      return
    }

    const allData = simulationData.pressureData
    const data = allData.slice(0, currentDataIndex + 1)

    const padding = 60
    const graphWidth = width - padding * 2
    const graphHeight = height - padding * 2

    // Draw grid
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 1
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(width - padding, y)
      ctx.stroke()
    }
    for (let i = 0; i <= 5; i++) {
      const x = padding + (graphWidth / 5) * i
      ctx.beginPath()
      ctx.moveTo(x, padding)
      ctx.lineTo(x, height - padding)
      ctx.stroke()
    }

    // Draw axes
    ctx.strokeStyle = textColor
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, height - padding)
    ctx.lineTo(width - padding, height - padding)
    ctx.stroke()

    ctx.fillStyle = textColor
    ctx.font = "bold 15px 'Inter', sans-serif"
    ctx.textAlign = "center"
    ctx.fillText(title, width / 2, 25)

    // Labels
    ctx.font = "13px 'Inter', sans-serif"
    ctx.fillText(xLabel, width / 2, height - 10)

    ctx.save()
    ctx.translate(15, height / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText(yLabel, 0, 0)
    ctx.restore()

    // Find min and max values for scaling
    const values = data.map((d: any) => d[dataKey])
    const times = data.map((d: any) => d.time)
    const minValue = Math.min(...values)
    const maxValue = Math.max(...values)
    const minTime = Math.min(...times)
    const maxTime = Math.max(...times)

    const valueRange = maxValue - minValue || 1
    const timeRange = maxTime - minTime || 1

    ctx.fillStyle = textColor
    ctx.font = "11px 'Inter', sans-serif"
    ctx.textAlign = "right"
    for (let i = 0; i <= 5; i++) {
      const value = maxValue - (valueRange / 5) * i
      const y = padding + (graphHeight / 5) * i
      ctx.fillText(value.toFixed(2), padding - 10, y + 4)
    }

    ctx.textAlign = "center"
    for (let i = 0; i <= 5; i++) {
      const time = minTime + (timeRange / 5) * i
      const x = padding + (graphWidth / 5) * i
      ctx.fillText(time.toFixed(1), x, height - padding + 20)
    }

    // Draw line graph
    ctx.strokeStyle = lineColor
    ctx.fillStyle = lineColor
    ctx.lineWidth = 3
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.beginPath()

    data.forEach((d: any, i: number) => {
      const x = padding + ((d.time - minTime) / timeRange) * graphWidth
      const y = height - padding - ((d[dataKey] - minValue) / valueRange) * graphHeight

      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })

    ctx.stroke()

    // Draw data points
    ctx.fillStyle = lineColor
    data.forEach((d: any) => {
      const x = padding + ((d.time - minTime) / timeRange) * graphWidth
      const y = height - padding - ((d[dataKey] - minValue) / valueRange) * graphHeight

      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-card border border-border rounded-lg p-4">
        <canvas ref={canvasRef1} className="w-full h-64" style={{ width: "100%", height: "16rem" }} />
      </div>
      <div className="bg-card border border-border rounded-lg p-4">
        <canvas ref={canvasRef2} className="w-full h-64" style={{ width: "100%", height: "16rem" }} />
      </div>
      <div className="bg-card border border-border rounded-lg p-4">
        <canvas ref={canvasRef3} className="w-full h-64" style={{ width: "100%", height: "16rem" }} />
      </div>
    </div>
  )
}
