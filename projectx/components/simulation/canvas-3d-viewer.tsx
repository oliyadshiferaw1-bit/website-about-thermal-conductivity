"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react"

interface Canvas3DViewerProps {
  material: string
  simulationData?: any
  fanPosition?: { x: number; y: number }
  fanEnabled?: boolean
  onFanPositionChange?: (position: { x: number; y: number }) => void
  currentTemps?: number[]
  mass?: number
  length?: number
  isPressureMode?: boolean
  viewMode?: "surface" | "molecular"
  fanSpeed?: number
  temperature?: number
  pressure?: number
}

export function Canvas3DViewer({
  material,
  simulationData,
  fanPosition,
  fanEnabled,
  onFanPositionChange,
  currentTemps = [25, 25, 25, 25, 25],
  mass = 1.0,
  length = 100,
  isPressureMode = false,
  viewMode = "surface",
  fanSpeed = 0,
  temperature = 25,
  pressure = 1,
}: Canvas3DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [rotation, setRotation] = useState({ x: 0.3, y: 0.4 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(100)
  const [currentAnimTemp, setCurrentAnimTemp] = useState(25)
  const targetTempRef = useRef(25)
  const animationFrameRef = useRef<number>()
  const [currentViewMode, setCurrentViewMode] = useState(viewMode)

  const isLiquid = material === "water" || material === "glycerin"

  useEffect(() => {
    if (currentTemps && Array.isArray(currentTemps) && currentTemps.length > 0) {
      const avgTemp = currentTemps.reduce((sum, t) => sum + t, 0) / currentTemps.length
      targetTempRef.current = avgTemp
    } else if (temperature !== undefined) {
      // Fallback to temperature prop if currentTemps is not valid
      targetTempRef.current = temperature
    }
  }, [currentTemps, temperature])

  useEffect(() => {
    setCurrentViewMode(viewMode)
  }, [viewMode])

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = canvas.clientWidth * dpr
    canvas.height = canvas.clientHeight * dpr
    ctx.scale(dpr, dpr)

    const width = canvas.clientWidth
    const height = canvas.clientHeight

    let isAnimating = true

    const animate = () => {
      if (!isAnimating) return

      ctx.clearRect(0, 0, width, height)

      const tempDiff = targetTempRef.current - currentAnimTemp
      const lerpSpeed = 0.02
      setCurrentAnimTemp((prev) => prev + tempDiff * lerpSpeed)

      if (currentViewMode === "molecular") {
        drawMolecularView(ctx, width, height, currentAnimTemp)
      } else {
        drawSurfaceView(ctx, width, height)
      }

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      isAnimating = false
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [
    material,
    zoom,
    rotation,
    currentViewMode,
    fanSpeed,
    fanEnabled,
    simulationData,
    isPressureMode,
    mass,
    length,
    currentTemps,
    fanPosition,
    onFanPositionChange,
  ])

  const drawMolecularView = (ctx: CanvasRenderingContext2D, width: number, height: number, avgTemp: number) => {
    // Temperature-proportional vibration: higher temp = more movement
    const vibrationAmplitude = (avgTemp / 25) * 4 // Linear relationship with temperature
    const centerX = width / 2
    const centerY = height / 2

    // Clean gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
    bgGradient.addColorStop(0, "#f0f0f0")
    bgGradient.addColorStop(1, "#fafafa")
    ctx.fillStyle = bgGradient
    ctx.fillRect(0, 0, width, height)

    const materials: Record<string, { atomSize: number; spacing: number; color: string }> = {
      copper: { atomSize: 8, spacing: 32, color: "#B87333" },
      water: { atomSize: 7, spacing: 35, color: "#4FC3F7" },
      glycerin: { atomSize: 7, spacing: 33, color: "#FFA726" },
      pyrex: { atomSize: 7.5, spacing: 30, color: "#90A4AE" },
      steel: { atomSize: 8, spacing: 30, color: "#78909C" },
    }

    const mat = materials[material] || materials.copper
    const t = Date.now() * 0.002
    const gridSize = 6

    const atoms: Array<{ x: number; y: number; z: number }> = []

    // Create 3D lattice structure centered at origin
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        for (let k = 0; k < gridSize; k++) {
          atoms.push({
            x: (i - gridSize / 2 + 0.5) * mat.spacing,
            y: (j - gridSize / 2 + 0.5) * mat.spacing,
            z: (k - gridSize / 2 + 0.5) * mat.spacing,
          })
        }
      }
    }

    // Apply rotation and projection with temperature-proportional vibration
    const atomsWithDepth = atoms
      .map((atom, idx) => {
        // Vibration increases with temperature
        const vibX = Math.sin(t + idx * 0.5) * vibrationAmplitude
        const vibY = Math.cos(t + idx * 0.7) * vibrationAmplitude
        const vibZ = Math.sin(t + idx * 0.3) * vibrationAmplitude

        const cosX = Math.cos(rotation.x)
        const sinX = Math.sin(rotation.x)
        const cosY = Math.cos(rotation.y)
        const sinY = Math.sin(rotation.y)

        // Rotate around X axis
        const y1 = (atom.y + vibY) * cosX - (atom.z + vibZ) * sinX
        const z1 = (atom.y + vibY) * sinX + (atom.z + vibZ) * cosX

        // Rotate around Y axis
        const x2 = (atom.x + vibX) * cosY + z1 * sinY
        const z2 = -(atom.x + vibX) * sinY + z1 * cosY

        // Apply zoom and perspective
        const scale = (zoom / 100) * (1 + z2 / 400)
        return {
          x: x2 * scale + centerX,
          y: y1 * scale + centerY,
          z: z2,
          scale,
          originalIdx: idx,
        }
      })
      .sort((a, b) => a.z - b.z)

    // Draw bonds
    ctx.strokeStyle = "rgba(120, 120, 120, 0.25)"
    ctx.lineWidth = 1.5

    for (let i = 0; i < atomsWithDepth.length; i++) {
      for (let j = i + 1; j < atomsWithDepth.length; j++) {
        const dx = atomsWithDepth[i].x - atomsWithDepth[j].x
        const dy = atomsWithDepth[i].y - atomsWithDepth[j].y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < mat.spacing * (zoom / 100) * 1.6) {
          ctx.beginPath()
          ctx.moveTo(atomsWithDepth[i].x, atomsWithDepth[i].y)
          ctx.lineTo(atomsWithDepth[j].x, atomsWithDepth[j].y)
          ctx.stroke()
        }
      }
    }

    // Draw atoms
    atomsWithDepth.forEach((atom) => {
      const depth = (atom.z + 200) / 400
      const brightness = 0.6 + depth * 0.4
      const atomRadius = mat.atomSize * atom.scale

      const gradient = ctx.createRadialGradient(
        atom.x - atomRadius * 0.35,
        atom.y - atomRadius * 0.35,
        0,
        atom.x,
        atom.y,
        atomRadius,
      )

      const baseColor = mat.color
      const r = Number.parseInt(baseColor.slice(1, 3), 16)
      const g = Number.parseInt(baseColor.slice(3, 5), 16)
      const b = Number.parseInt(baseColor.slice(5, 7), 16)

      gradient.addColorStop(
        0,
        `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)}, ${brightness})`,
      )
      gradient.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${brightness})`)
      gradient.addColorStop(
        1,
        `rgba(${Math.max(0, r - 40)}, ${Math.max(0, g - 40)}, ${Math.max(0, b - 40)}, ${brightness})`,
      )

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(atom.x, atom.y, atomRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = `rgba(0, 0, 0, ${0.15 * brightness})`
      ctx.lineWidth = 1
      ctx.stroke()
    })

    // Temperature indicator
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)"
    ctx.font = "bold 14px Inter, sans-serif"
    ctx.fillText(`Temperature: ${avgTemp.toFixed(1)}°C`, 15, height - 15)
  }

  const drawSurfaceView = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const centerX = width / 2
    const centerY = height / 2

    // Clean gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
    bgGradient.addColorStop(0, "#f5f5f5")
    bgGradient.addColorStop(1, "#e8e8e8")
    ctx.fillStyle = bgGradient
    ctx.fillRect(0, 0, width, height)

    const cosX = Math.cos(rotation.x)
    const sinX = Math.sin(rotation.x)
    const cosY = Math.cos(rotation.y)
    const sinY = Math.sin(rotation.y)

    const cylinderRadius = length * 0.3
    const cylinderHeight = length
    const liquidHeight = cylinderHeight * 0.75
    const segments = 32

    // Generate cylinder vertices for glass container
    const topRing: Array<{ x: number; y: number; z: number }> = []
    const bottomRing: Array<{ x: number; y: number; z: number }> = []

    // Generate liquid surface vertices
    const liquidTopRing: Array<{ x: number; y: number; z: number }> = []
    const liquidBottomRing: Array<{ x: number; y: number; z: number }> = []

    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      const x = Math.cos(angle) * cylinderRadius
      const z = Math.sin(angle) * cylinderRadius

      // Glass container vertices
      topRing.push({ x, y: -cylinderHeight / 2, z })
      bottomRing.push({ x, y: cylinderHeight / 2, z })

      // Liquid vertices (slightly smaller radius and different height)
      const liquidRadius = cylinderRadius * 0.95
      const liquidX = Math.cos(angle) * liquidRadius
      const liquidZ = Math.sin(angle) * liquidRadius
      const liquidYTop =
        -cylinderHeight / 2 + (cylinderHeight - liquidHeight) + Math.sin(angle * 3 + Date.now() / 1000) * 2

      liquidTopRing.push({ x: liquidX, y: liquidYTop, z: liquidZ })
      liquidBottomRing.push({ x: liquidX, y: cylinderHeight / 2, z: liquidZ })
    }

    // Project vertices
    const project = (v: { x: number; y: number; z: number }, rotation: { x: number; y: number }, zoom: number) => {
      const y1 = v.y * Math.cos(rotation.x) - v.z * Math.sin(rotation.x)
      const z1 = v.y * Math.sin(rotation.x) + v.z * Math.cos(rotation.x)
      const x2 = v.x * Math.cos(rotation.y) + z1 * Math.sin(rotation.y)
      const z2 = -v.x * Math.sin(rotation.y) + z1 * Math.cos(rotation.y)

      const scale = zoom / 100
      return {
        x: x2 * scale + centerX,
        y: y1 * scale + centerY,
        z: z2,
      }
    }

    const topProjected = topRing.map((v) => project(v, rotation, zoom))
    const bottomProjected = bottomRing.map((v) => project(v, rotation, zoom))
    const liquidTopProjected = liquidTopRing.map((v) => project(v, rotation, zoom))
    const liquidBottomProjected = liquidBottomRing.map((v) => project(v, rotation, zoom))

    // Material colors
    const colors = {
      copper: { light: "#D4A574", mid: "#B87333", dark: "#9E6F47" },
      steel: { light: "#95A5B0", mid: "#78909C", dark: "#6A7A88" },
      water: { light: "#64B5F6", mid: "#2196F3", dark: "#1976D2" },
      glycerin: { light: "#FFD54F", mid: "#FFC107", dark: "#FFA000" },
      pyrex: { light: "#B0BEC5", mid: "#90A4AE", dark: "#78909C" },
    }

    const matColors = colors[material as keyof typeof colors] || colors.copper

    if (isLiquid) {
      // Draw liquid body
      for (let i = 0; i < segments; i++) {
        ctx.beginPath()
        ctx.moveTo(liquidTopProjected[i].x, liquidTopProjected[i].y)
        ctx.lineTo(liquidTopProjected[i + 1].x, liquidTopProjected[i + 1].y)
        ctx.lineTo(liquidBottomProjected[i + 1].x, liquidBottomProjected[i + 1].y)
        ctx.lineTo(liquidBottomProjected[i].x, liquidBottomProjected[i].y)
        ctx.closePath()

        const normalAngle = (i / segments) * Math.PI * 2
        const lightness = Math.cos(normalAngle - rotation.y) * 0.3 + 0.7

        const gradient = ctx.createLinearGradient(
          liquidTopProjected[i].x,
          liquidTopProjected[i].y,
          liquidBottomProjected[i].x,
          liquidBottomProjected[i].y,
        )

        gradient.addColorStop(0, matColors.light + "DD")
        gradient.addColorStop(0.5, matColors.mid + "EE")
        gradient.addColorStop(1, matColors.dark + "DD")

        ctx.fillStyle = gradient
        ctx.fill()
      }

      // Draw liquid surface with wave effect
      ctx.beginPath()
      liquidTopProjected.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.closePath()

      const liquidSurfaceGradient = ctx.createRadialGradient(
        centerX,
        liquidTopProjected[0].y,
        0,
        centerX,
        liquidTopProjected[0].y,
        cylinderRadius * (zoom / 100),
      )
      liquidSurfaceGradient.addColorStop(0, matColors.light + "FF")
      liquidSurfaceGradient.addColorStop(0.7, matColors.mid + "EE")
      liquidSurfaceGradient.addColorStop(1, matColors.mid + "CC")
      ctx.fillStyle = liquidSurfaceGradient
      ctx.fill()
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)"
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Draw glass container sides
      for (let i = 0; i < segments; i++) {
        ctx.beginPath()
        ctx.moveTo(topProjected[i].x, topProjected[i].y)
        ctx.lineTo(topProjected[i + 1].x, topProjected[i + 1].y)
        ctx.lineTo(bottomProjected[i + 1].x, bottomProjected[i + 1].y)
        ctx.lineTo(bottomProjected[i].x, bottomProjected[i].y)
        ctx.closePath()

        const normalAngle = (i / segments) * Math.PI * 2
        const lightness = Math.cos(normalAngle - rotation.y) * 0.2 + 0.3

        // Glass effect - very transparent with highlights
        ctx.fillStyle = `rgba(220, 230, 240, ${lightness * 0.15})`
        ctx.fill()

        // Glass reflections
        ctx.strokeStyle = `rgba(255, 255, 255, ${lightness * 0.4})`
        ctx.lineWidth = 1.5
        ctx.stroke()
      }

      // Draw glass top rim
      ctx.beginPath()
      topProjected.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.closePath()
      ctx.fillStyle = "rgba(220, 230, 240, 0.25)"
      ctx.fill()
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw glass bottom
      ctx.beginPath()
      bottomProjected.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.closePath()
      ctx.fillStyle = "rgba(220, 230, 240, 0.3)"
      ctx.fill()
      ctx.strokeStyle = "rgba(200, 210, 220, 0.6)"
      ctx.lineWidth = 2
      ctx.stroke()
    } else {
      // Draw cylinder body (side faces) for solids
      for (let i = 0; i < segments; i++) {
        ctx.beginPath()
        ctx.moveTo(topProjected[i].x, topProjected[i].y)
        ctx.lineTo(topProjected[i + 1].x, topProjected[i + 1].y)
        ctx.lineTo(bottomProjected[i + 1].x, bottomProjected[i + 1].y)
        ctx.lineTo(bottomProjected[i].x, bottomProjected[i].y)
        ctx.closePath()

        const normalAngle = (i / segments) * Math.PI * 2
        const lightness = Math.cos(normalAngle - rotation.y) * 0.3 + 0.7

        const r = Number.parseInt(matColors.mid.slice(1, 3), 16)
        const g = Number.parseInt(matColors.mid.slice(3, 5), 16)
        const b = Number.parseInt(matColors.mid.slice(5, 7), 16)
        ctx.fillStyle = `rgba(${r * lightness}, ${g * lightness}, ${b * lightness}, 1)`

        ctx.fill()
        ctx.strokeStyle = "rgba(0, 0, 0, 0.2)"
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // Draw top cap for solids
      ctx.beginPath()
      topProjected.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.closePath()

      const topGradient = ctx.createRadialGradient(
        centerX,
        topProjected[0].y,
        0,
        centerX,
        topProjected[0].y,
        cylinderRadius * (zoom / 100),
      )
      topGradient.addColorStop(0, matColors.light)
      topGradient.addColorStop(1, matColors.mid)
      ctx.fillStyle = topGradient
      ctx.fill()
      ctx.strokeStyle = "rgba(0, 0, 0, 0.3)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw bottom cap for solids
      ctx.beginPath()
      bottomProjected.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.closePath()

      const bottomGradient = ctx.createRadialGradient(
        centerX,
        bottomProjected[0].y,
        0,
        centerX,
        bottomProjected[0].y,
        cylinderRadius * (zoom / 100),
      )
      bottomGradient.addColorStop(0, matColors.mid)
      bottomGradient.addColorStop(1, matColors.dark)
      ctx.fillStyle = bottomGradient
      ctx.fill()
      ctx.strokeStyle = "rgba(0, 0, 0, 0.3)"
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // Temperature indicator
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)"
    ctx.font = "bold 14px Inter, sans-serif"
    ctx.fillText(`Temperature: ${targetTempRef.current.toFixed(1)}°C`, 15, height - 15)

    // Draw temperature sensor points as text labels only
    if (!isPressureMode && currentTemps && currentTemps.length === 5) {
      const sensorPositions = [0.1, 0.3, 0.5, 0.7, 0.9] // Heights along the cylinder

      sensorPositions.forEach((heightRatio, idx) => {
        const sensorY = topProjected[0].y + (bottomProjected[0].y - topProjected[0].y) * heightRatio
        const sensorX = centerX + cylinderRadius * (zoom / 100) * 1.2 // Position to the right of cylinder

        const temp = currentTemps[idx]

        // Color based on temperature (blue to red gradient)
        const tempNormalized = Math.max(0, Math.min(1, (temp - 0) / 100))
        const r = Math.floor(tempNormalized * 255)
        const b = Math.floor((1 - tempNormalized) * 255)

        // Draw temperature text label only
        ctx.fillStyle = `rgba(${r}, 100, ${b}, 0.9)`
        ctx.font = "bold 12px Inter, sans-serif"
        ctx.textAlign = "left"
        ctx.fillText(`${temp.toFixed(1)}°C`, sensorX, sensorY)
      })
    }

    // Draw fan if enabled
    if (fanEnabled && fanPosition && !isPressureMode) {
      const fanX = fanPosition.x * width
      const fanY = fanPosition.y * height
      const fanSize = 30

      for (let i = 0; i < 3; i++) {
        const angle = Date.now() * 0.01 * (1 + fanSpeed / 50) + (i * Math.PI * 2) / 3
        const bladeLength = fanSize * 0.8
        const endX = fanX + Math.cos(angle) * bladeLength
        const endY = fanY + Math.sin(angle) * bladeLength

        ctx.strokeStyle = "rgba(100, 100, 100, 0.7)"
        ctx.lineWidth = 4
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(fanX, fanY)
        ctx.lineTo(endX, endY)
        ctx.stroke()
      }
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setIsDragging(true)
    setDragStart({ x: e.clientX, y: e.clientY })
    setLastMouse({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isDragging) {
      const dx = e.clientX - lastMouse.x
      const dy = e.clientY - lastMouse.y

      setRotation((prev) => ({
        x: prev.x + dy * 0.01,
        y: prev.y + dx * 0.01,
      }))

      setLastMouse({ x: e.clientX, y: e.clientY })
    }
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setZoom((prev) => Math.max(50, Math.min(200, prev - e.deltaY * 0.1)))
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation()
    if (e.touches.length === 1) {
      setIsDragging(true)
      setLastMouse({ x: e.touches[0].clientX, y: e.touches[0].clientY })
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.stopPropagation()
    if (isDragging && e.touches.length === 1) {
      const dx = e.touches[0].clientX - lastMouse.x
      const dy = e.touches[0].clientY - lastMouse.y

      setRotation((prev) => ({
        x: prev.x + dy * 0.01,
        y: prev.y + dx * 0.01,
      }))

      setLastMouse({ x: e.touches[0].clientX, y: e.touches[0].clientY })
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(200, prev + 10))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(50, prev - 10))
  }

  const handleResetZoom = () => {
    setZoom(100)
    setRotation({ x: 0.3, y: 0.4 })
  }

  return (
    <div className="w-full h-full flex flex-col gap-3 p-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">3D Visualization</h3>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={currentViewMode === "surface" ? "default" : "outline"}
            onClick={() => setCurrentViewMode("surface")}
            className="text-xs h-7"
          >
            Surface
          </Button>
          <Button
            size="sm"
            variant={currentViewMode === "molecular" ? "default" : "outline"}
            onClick={() => setCurrentViewMode("molecular")}
            className="text-xs h-7"
          >
            Molecular
          </Button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 bg-muted/30 rounded-lg border border-border overflow-hidden relative"
        style={{ touchAction: "none" }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-move"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: "none" }}
        />

        <div className="absolute top-2 right-2 flex flex-col gap-1 bg-background/80 backdrop-blur-sm rounded-lg p-1 border border-border">
          <Button size="icon" variant="ghost" onClick={handleZoomIn} className="h-8 w-8">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={handleZoomOut} className="h-8 w-8">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={handleResetZoom} className="h-8 w-8">
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground text-center">
        Drag to rotate • Scroll to zoom • Use buttons to control zoom
      </div>
    </div>
  )
}
