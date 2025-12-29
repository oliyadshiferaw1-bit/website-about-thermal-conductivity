# Complete Code Explanation: 3D Physics Simulation Website

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Python Physics Engine](#python-physics-engine)
4. [React Components](#react-components)
5. [Integration Architecture](#integration-architecture)
6. [How Everything Works Together](#how-everything-works-together)

---

## Project Overview

This is a web-based physics simulation platform that allows users to visualize and interact with thermal and pressure simulations in real-time. The project combines Python-based physics calculations with React-based 3D visualizations.

**Key Features:**
- Real-time thermal simulations with accurate heat transfer calculations
- Pressure simulations with material deformation modeling
- Interactive 3D visualizations (surface and molecular views)
- Real-time graph plotting of temperature and pressure data
- Multiple material support (copper, water, glycerin, pyrex, steel)

---

## Technology Stack

### Frontend
- **Next.js 16**: React framework with App Router for server-side rendering
- **TypeScript**: Type-safe JavaScript for better code quality
- **Tailwind CSS v4**: Utility-first CSS framework for styling
- **Recharts**: Library for rendering interactive charts
- **Canvas API**: Native HTML5 canvas for 3D rendering

### Backend
- **Next.js API Routes**: Serverless functions for handling requests
- **Python 3**: Physics calculations and simulations
- **Node.js Child Process**: Bridge between JavaScript and Python

---

## Python Physics Engine

### File: `scripts/physics_engine.py`

This is the core physics calculation module that implements real-world physics formulas.

#### Class: `MaterialProperties`

```python
class MaterialProperties:
    """Real-world material constants"""
    
    MATERIALS = {
        'copper': {
            'specific_heat': 385,  # J/(kg·K) - Energy needed to raise 1kg by 1°C
            'density': 8960,  # kg/m³ - Mass per unit volume
            'thermal_conductivity': 401,  # W/(m·K) - Heat transfer rate
            'thermal_expansion': 16.5e-6,  # 1/K - Volume change per degree
            'melting_point': 1085,  # °C - Temperature at which solid becomes liquid
            'boiling_point': 2562,  # °C - Temperature at which liquid becomes gas
            'bulk_modulus': 140e9,  # Pa - Resistance to compression
        },
        # ... other materials
    }
```

**Explanation:**
- `specific_heat`: How much energy is required to heat the material. Water has high specific heat (4186), meaning it takes a lot of energy to heat it up.
- `thermal_conductivity`: How quickly heat moves through the material. Metals like copper (401) conduct heat much faster than water (0.6).
- `bulk_modulus`: How resistant the material is to being compressed. Higher values mean harder to compress.

#### Class: `ThermalSimulation`

```python
class ThermalSimulation:
    def __init__(self, material, base_temp=25):
        self.material = material
        self.props = MaterialProperties.MATERIALS[material]
        self.base_temp = base_temp
        self.ambient_temp = 25
```

**Constructor Explanation:**
- Creates a new thermal simulation for a specific material
- `base_temp`: Starting temperature (default: 25°C room temperature)
- `ambient_temp`: Surrounding air temperature

```python
def simulate(self, thermal_energy_kj, fan_strength, time_steps=50):
    dt = 0.5  # time step in seconds
    mass = 1.0  # kg (simplified)
    surface_area = 0.1  # m²
    
    # Convection coefficient enhanced by fan
    h = 10 * (1 + fan_strength / 100)  # W/(m²·K)
```

**Simulation Method Explanation:**
- `dt`: Each time step is 0.5 seconds. With 50 steps, we simulate 25 seconds total.
- `h`: Convection coefficient - how fast heat is carried away by air. Fan increases this value.
  - No fan: h = 10
  - 100% fan: h = 20 (twice as fast cooling)

```python
for step in range(time_steps):
    # Energy input per step
    energy_input = (thermal_energy_kj * 1000) / time_steps  # J
    
    # Temperature increase from energy input
    # Formula: Q = m × c × ΔT  →  ΔT = Q / (m × c)
    temp_increase = energy_input / (mass * self.props['specific_heat'])
    
    # Heat loss via convection (Newton's law of cooling)
    # Formula: Q = h × A × (T - T_ambient) × dt
    heat_loss = h * surface_area * (current_temp - self.ambient_temp) * dt
    temp_decrease = heat_loss / (mass * self.props['specific_heat'])
    
    # Update temperature
    current_temp = current_temp + temp_increase - temp_decrease
```

**Physics Formulas Explained:**

1. **Heating Formula**: `Q = m × c × ΔT`
   - Q: Heat energy (Joules)
   - m: Mass (kg)
   - c: Specific heat capacity
   - ΔT: Temperature change
   - Rearranged: `ΔT = Q / (m × c)`

2. **Newton's Law of Cooling**: `Q_loss = h × A × (T - T_ambient) × dt`
   - h: Heat transfer coefficient
   - A: Surface area
   - T: Current temperature
   - T_ambient: Ambient temperature
   - dt: Time step

```python
# 5 spatial points with temperature gradient
point_temps = {
    'point1': current_temp * 1.1,  # Hottest (110% of average)
    'point2': current_temp * 1.05,  # Hot (105%)
    'point3': current_temp,  # Center (100%)
    'point4': current_temp * 0.95,  # Cool (95%)
    'point5': current_temp * 0.9,  # Coolest (90% - near fan)
}
```

**Temperature Distribution:**
- Real objects don't have uniform temperature
- Creates 5 measurement points across the object
- Point 1 is hottest (furthest from cooling)
- Point 5 is coolest (nearest to fan)

#### Class: `PressureSimulation`

```python
def simulate(self, pressure_atm, temperature=25, mass=1.0, length=100):
    # Convert units
    pressure_pa = pressure_atm * 101325  # Pascals (1 atm = 101,325 Pa)
    temp_kelvin = temperature + 273.15
    diameter_m = 5 / 100  # 5cm to meters
    length_m = length / 100  # cm to meters
    
    # Calculate initial volume (cylinder)
    # Formula: V = π × r² × h
    volume_initial = math.pi * (diameter_m / 2) ** 2 * length_m  # m³
```

**Volume Calculation:**
- Objects are modeled as cylinders
- π × r² gives circular cross-section area
- Multiply by height (length) to get volume

```python
# Thermal expansion
# Formula: ΔV = V₀ × β × ΔT
thermal_expansion_coeff = self.props['thermal_expansion']
temp_change = temperature - 25  # From room temp
thermal_volume_change = volume_initial * thermal_expansion_coeff * temp_change
volume_after_thermal = volume_initial + thermal_volume_change
```

**Thermal Expansion Explained:**
- Materials expand when heated
- β (beta): Thermal expansion coefficient
- Water expands 207×10⁻⁶ per degree (0.0207% per °C)
- Steel expands 12×10⁻⁶ per degree (0.0012% per °C)

```python
# Pressure compression
# Formula: ΔV/V₀ = -ΔP/K (Bulk Modulus equation)
bulk_modulus = self.props['bulk_modulus']
pressure_change = pressure_pa - 101325  # From atmospheric
compression_ratio = -pressure_change / bulk_modulus
volume_after_pressure = volume_after_thermal * (1 + compression_ratio)
```

**Compression Explained:**
- K: Bulk modulus (resistance to compression)
- Higher pressure = smaller volume (negative ratio)
- Formula relates pressure change to volume change
- Example: If K = 1e9 Pa and ΔP = 1e6 Pa, compression = -0.001 (0.1% smaller)

```python
# Calculate stress (force per unit area)
cross_section_area = math.pi * (diameter_m / 2) ** 2
stress_mpa = pressure_pa / 1e6  # Convert to MPa (megapascals)

# Detect rupture/burst
yield_strength = self.props.get('bulk_modulus', 1e9) / 1e7  # Approximate
if stress_mpa > yield_strength:
    events.append({
        'type': 'rupture',
        'description': "⚠️ MATERIAL RUPTURE!"
    })
```

**Stress and Failure:**
- Stress = Force / Area (measured in Pa or MPa)
- Every material has a "yield strength" - maximum stress before breaking
- When applied stress > yield strength, material ruptures

### File: `scripts/physics_engine_cli.py`

This is the command-line interface that allows Node.js to call the Python physics engine.

```python
#!/usr/bin/env python3
import sys
import json
from physics_engine import ThermalSimulation, PressureSimulation

def main():
    # Read command-line arguments
    # sys.argv[0] is the script name
    # sys.argv[1] is mode ("thermal" or "pressure")
    # sys.argv[2] is material ("copper", "water", etc.)
    # ...and so on
    
    if len(sys.argv) < 7:
        print(json.dumps({"error": "Insufficient arguments"}))
        sys.exit(1)
    
    mode = sys.argv[1]
    material = sys.argv[2]
    thermal_energy = float(sys.argv[3])
    fan_strength = float(sys.argv[4])
    pressure = float(sys.argv[5])
    base_temp = float(sys.argv[6])
```

**How Command-Line Arguments Work:**
- When Node.js runs: `python3 script.py thermal copper 500 50 1 25`
- `sys.argv[1]` = "thermal"
- `sys.argv[2]` = "copper"
- `sys.argv[3]` = "500" (converted to float)

```python
    try:
        if mode == "thermal":
            sim = ThermalSimulation(material, base_temp=base_temp)
            result = sim.simulate(
                thermal_energy_kj=thermal_energy,
                fan_strength=fan_strength,
                time_steps=50
            )
            print(json.dumps(result, indent=2))  # Print JSON to stdout
```

**JSON Output:**
- Python prints simulation results as JSON
- Node.js reads this JSON from Python's stdout
- `json.dumps()` converts Python dictionary to JSON string

---

## React Components

### File: `components/simulation/canvas-3d-viewer.tsx`

This component renders the interactive 3D visualization using HTML5 Canvas.

#### Component State

```typescript
const [rotation, setRotation] = useState({ x: 0.3, y: 0.4 })
const [isDragging, setIsDragging] = useState(false)
const [zoom, setZoom] = useState(100)
const [currentAnimTemp, setCurrentAnimTemp] = useState(25)
```

**State Variables Explained:**
- `rotation`: Current 3D rotation angles (x: vertical, y: horizontal) in radians
- `isDragging`: Boolean flag - is user currently dragging to rotate?
- `zoom`: Zoom level (100 = normal, 50 = zoomed out, 200 = zoomed in)
- `currentAnimTemp`: Smoothly animated temperature value

#### Animation Loop

```typescript
useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    
    // High DPI display support
    const dpr = window.devicePixelRatio || 1
    canvas.width = canvas.clientWidth * dpr
    canvas.height = canvas.clientHeight * dpr
    ctx.scale(dpr, dpr)
```

**High DPI Explained:**
- `devicePixelRatio`: Number of physical pixels per CSS pixel
- Retina displays have dpr = 2 (2× resolution)
- Without scaling, canvas looks blurry on Retina displays
- We multiply canvas size by dpr, then scale context back

```typescript
    let isAnimating = true
    
    const animate = () => {
        if (!isAnimating) return
        
        ctx.clearRect(0, 0, width, height)  // Clear previous frame
        
        // Smooth temperature animation using lerp (linear interpolation)
        const tempDiff = targetTempRef.current - currentAnimTemp
        const lerpSpeed = 0.02  // 2% per frame = smooth transition
        setCurrentAnimTemp((prev) => prev + tempDiff * lerpSpeed)
        
        if (currentViewMode === "molecular") {
            drawMolecularView(ctx, width, height, currentAnimTemp)
        } else {
            drawSurfaceView(ctx, width, height)
        }
        
        animationFrameRef.current = requestAnimationFrame(animate)
    }
    
    animate()  // Start the loop
```

**requestAnimationFrame Explained:**
- Browser API that calls function before next repaint (~60 FPS)
- More efficient than setInterval
- Automatically pauses when tab is not visible
- Creates smooth animations

**Linear Interpolation (Lerp):**
- Instead of jumping directly to new temperature, we gradually move towards it
- Formula: `new_value = old_value + (target - old_value) × speed`
- speed = 0.02 means we move 2% closer each frame
- Creates smooth, natural-looking temperature changes

#### Molecular View Rendering

```typescript
const drawMolecularView = (ctx, width, height, avgTemp) => {
    const vibrationAmplitude = Math.sqrt(avgTemp / 25) * 3
```

**Vibration Based on Temperature:**
- Higher temperature = more kinetic energy = more vibration
- `Math.sqrt(temp / 25)` makes vibration increase non-linearly
- At 25°C: amplitude = 3 pixels
- At 100°C: amplitude = 6 pixels

```typescript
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
```

**3D Grid Explained:**
- Creates a 6×6×6 = 216 atom lattice
- `i - gridSize/2 + 0.5` centers the grid at origin (0,0,0)
- `mat.spacing` determines distance between atoms
- Triple nested loop creates 3D structure

```typescript
    // Apply rotation and projection
    const atomsWithDepth = atoms.map((atom, idx) => {
        // Add vibration (thermal motion)
        const vibX = Math.sin(t + idx * 0.5) * vibrationAmplitude
        const vibY = Math.cos(t + idx * 0.7) * vibrationAmplitude
        const vibZ = Math.sin(t + idx * 0.3) * vibrationAmplitude
        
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
            z: z2
        }
    })
    .sort((a, b) => a.z - b.z)  // Sort by depth (painter's algorithm)
```

**3D Rotation Math:**
- Uses rotation matrices for 3D transformations
- `cosX`, `sinX`: Cosine and sine of rotation angle
- X-axis rotation: rotates around horizontal axis (pitch)
- Y-axis rotation: rotates around vertical axis (yaw)

**Perspective Projection:**
- `scale = (zoom / 100) * (1 + z2 / 400)`
- Objects further away (negative z) appear smaller
- Objects closer (positive z) appear larger
- Simulates perspective without full 3D matrix math

**Painter's Algorithm:**
- Sort atoms by z-depth (furthest to nearest)
- Draw furthest first, nearest last
- Creates correct occlusion (near objects cover far objects)

```typescript
    // Draw bonds between nearby atoms
    for (let i = 0; i < atomsWithDepth.length; i++) {
        for (let j = i + 1; j < atomsWithDepth.length; j++) {
            const dx = atomsWithDepth[i].x - atomsWithDepth[j].x
            const dy = atomsWithDepth[i].y - atomsWithDepth[j].y
            const dist = Math.sqrt(dx * dx + dy * dy)  // Euclidean distance
            
            if (dist < mat.spacing * (zoom / 100) * 1.6) {
                ctx.beginPath()
                ctx.moveTo(atomsWithDepth[i].x, atomsWithDepth[i].y)
                ctx.lineTo(atomsWithDepth[j].x, atomsWithDepth[j].y)
                ctx.stroke()
            }
        }
    }
```

**Bond Detection:**
- Calculate 2D distance between each pair of atoms
- If distance < threshold, draw a line (bond)
- Threshold scales with zoom level
- Creates molecular structure appearance

```typescript
    // Draw atoms with depth-based shading
    atomsWithDepth.forEach((atom) => {
        const depth = (atom.z + 200) / 400  // Normalize to 0-1
        const brightness = 0.6 + depth * 0.4  // 0.6 to 1.0
        
        const gradient = ctx.createRadialGradient(
            atom.x - atomRadius * 0.35,  // Light source offset
            atom.y - atomRadius * 0.35,
            0,
            atom.x,
            atom.y,
            atomRadius,
        )
        
        gradient.addColorStop(0, "light color")  // Center (highlight)
        gradient.addColorStop(0.7, "base color")  // Middle
        gradient.addColorStop(1, "dark color")  // Edge (shadow)
        
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(atom.x, atom.y, atomRadius, 0, Math.PI * 2)
        ctx.fill()
    })
```

**Radial Gradient for 3D Effect:**
- Creates spherical appearance on 2D canvas
- Light source positioned top-left (offset by 0.35)
- Three color stops create highlight → base → shadow
- Simulates light reflecting off spherical atoms

#### Mouse Interaction

```typescript
const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()  // Don't let event bubble to parent
    setIsDragging(true)
    setLastMouse({ x: e.clientX, y: e.clientY })
}

const handleMouseMove = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isDragging) {
        const dx = e.clientX - lastMouse.x  // Horizontal movement
        const dy = e.clientY - lastMouse.y  // Vertical movement
        
        setRotation((prev) => ({
            x: prev.x + dy * 0.01,  // Vertical drag → X rotation
            y: prev.y + dx * 0.01,  // Horizontal drag → Y rotation
        }))
        
        setLastMouse({ x: e.clientX, y: e.clientY })
    }
}
```

**Event Propagation:**
- `e.stopPropagation()` prevents event from bubbling up
- Without this, scrolling the 3D viewer would also scroll the page
- Creates isolated interaction zone

**Rotation Mapping:**
- Horizontal mouse drag (dx) → Rotate around Y axis (left/right)
- Vertical mouse drag (dy) → Rotate around X axis (up/down)
- Multiply by 0.01 to reduce sensitivity

```typescript
const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()  // Prevent page scroll
    e.stopPropagation()
    setZoom((prev) => Math.max(50, Math.min(200, prev - e.deltaY * 0.1)))
}
```

**Zoom Control:**
- `e.deltaY`: Mouse wheel delta (positive = scroll down, negative = scroll up)
- `Math.max(50, Math.min(200, ...))`: Clamp zoom between 50% and 200%
- `preventDefault()` stops page scroll

### File: `components/simulation/thermal-graphs.tsx`

This component displays real-time temperature graphs using Recharts.

```typescript
const [currentDataIndex, setCurrentDataIndex] = useState(0)

useEffect(() => {
    if (!simulationData?.temperatures) return
    
    const interval = setInterval(() => {
        setCurrentDataIndex((prev) => {
            if (prev >= simulationData.temperatures.length - 1) {
                return 0  // Loop back to start
            }
            return prev + 1
        })
    }, 100)  // Update every 100ms
    
    return () => clearInterval(interval)
}, [simulationData])

const displayData = simulationData?.temperatures.slice(0, currentDataIndex + 1) || []
```

**Real-Time Animation:**
- `currentDataIndex` tracks which data point we're showing
- `setInterval` increments index every 100ms
- `slice(0, currentDataIndex + 1)` shows only data up to current point
- Creates effect of graph "drawing itself" over time
- When reaching end, loops back to start (continuous animation)

```typescript
<LineChart data={displayData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis 
        dataKey="time" 
        label={{ value: 'Time (s)', position: 'insideBottom', offset: -5 }}
    />
    <YAxis 
        label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }}
    />
    <Tooltip />
    <Legend />
    <Line 
        type="monotone" 
        dataKey="point1" 
        stroke="#ef4444" 
        name="Point 1 (Hottest)"
        dot={false}  // Don't show dots for performance
    />
    <Line type="monotone" dataKey="point2" stroke="#f97316" name="Point 2" dot={false} />
    <Line type="monotone" dataKey="point3" stroke="#eab308" name="Point 3" dot={false} />
    <Line type="monotone" dataKey="point4" stroke="#3b82f6" name="Point 4" dot={false} />
    <Line type="monotone" dataKey="point5" stroke="#06b6d4" name="Point 5 (Coolest)" dot={false} />
</LineChart>
```

**Recharts Configuration:**
- `CartesianGrid`: Background grid with dashed lines (3px dash, 3px gap)
- `dataKey`: Which field from data to plot
- `stroke`: Line color (red = hot, blue = cool)
- `type="monotone"`: Smooth curved lines (not jagged)
- `dot={false}`: Improves performance by not rendering individual dots

### File: `components/simulation/pressure-graphs.tsx`

Similar to thermal graphs but for pressure-volume relationships.

```typescript
const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
canvas.width = canvas.clientWidth * dpr
canvas.height = canvas.clientHeight * dpr
ctx.scale(dpr, dpr)

// Anti-aliasing for crisp text
ctx.textBaseline = 'middle'
ctx.textAlign = 'center'
ctx.font = `bold ${16}px Inter, sans-serif`
```

**High-Quality Text Rendering:**
- Scale canvas by DPR for sharp display on Retina screens
- `textBaseline` and `textAlign` center text properly
- Use web-safe font (Inter) with fallback to sans-serif
- Bold weight improves readability at small sizes

---

## Integration Architecture

### File: `app/api/simulate-thermal/route.ts`

This is a Next.js API Route that bridges the React frontend with the Python backend.

```typescript
import { NextResponse } from 'next/server'
import { spawn } from 'child_process'
import path from 'path'

export async function POST(request: Request) {
    try {
        const { material, thermalEnergy, fanStrength, pressure, baseTemp } = await request.json()
```

**Next.js API Routes:**
- Files in `app/api/` folder become HTTP endpoints
- `POST` function handles POST requests
- `request.json()` parses incoming JSON body

```typescript
        const scriptPath = path.join(process.cwd(), 'scripts', 'physics_engine_cli.py')
        
        const pythonProcess = spawn('python3', [
            scriptPath,
            'thermal',
            material,
            thermalEnergy.toString(),
            fanStrength.toString(),
            pressure.toString(),
            baseTemp.toString(),
        ])
```

**Spawning Python Process:**
- `spawn` creates new child process running Python
- `process.cwd()`: Current working directory
- `path.join`: Safely combines path segments (works on Windows/Mac/Linux)
- Arguments passed as array of strings

```typescript
        let stdout = ''
        let stderr = ''
        
        pythonProcess.stdout.on('data', (data) => {
            stdout += data.toString()
        })
        
        pythonProcess.stderr.on('data', (data) => {
            stderr += data.toString()
        })
        
        await new Promise((resolve, reject) => {
            pythonProcess.on('close', (code) => {
                if (code !== 0) {
                    reject(new Error(`Python process exited with code ${code}: ${stderr}`))
                } else {
                    resolve(null)
                }
            })
        })
```

**Inter-Process Communication (IPC):**
- `stdout`: Standard output stream (normal output)
- `stderr`: Standard error stream (error messages)
- `on('data')`: Event fires when data is available
- `on('close')`: Event fires when process exits
- `await new Promise`: Waits for process to complete

```typescript
        const result = JSON.parse(stdout)
        return NextResponse.json(result)
        
    } catch (error) {
        console.error('Simulation error:', error)
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        )
    }
}
```

**Response Handling:**
- `JSON.parse(stdout)`: Convert Python's JSON string to JavaScript object
- `NextResponse.json()`: Send JSON response to frontend
- Status 500: Internal server error

---

## How Everything Works Together

### Complete Data Flow

1. **User Interaction** (Browser)
   ```
   User adjusts sliders → React state updates
   ```

2. **Simulation Request** (Frontend)
   ```typescript
   const response = await fetch('/api/simulate-thermal', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({
           material: 'copper',
           thermalEnergy: 500,
           fanStrength: 50,
           pressure: 1,
           baseTemp: 25
       })
   })
   ```

3. **API Route** (Next.js Server)
   ```typescript
   spawn('python3', ['script.py', 'thermal', 'copper', '500', '50', '1', '25'])
   ```

4. **Python Calculation** (Physics Engine)
   ```python
   sim = ThermalSimulation('copper', base_temp=25)
   result = sim.simulate(thermal_energy_kj=500, fan_strength=50)
   print(json.dumps(result))
   ```

5. **Response Journey** (Back to Frontend)
   ```
   Python stdout → Node.js → API Response → React State → UI Update
   ```

6. **3D Visualization** (Canvas Rendering)
   ```typescript
   requestAnimationFrame → drawMolecularView → Canvas pixels update
   ```

7. **Graph Animation** (Recharts)
   ```typescript
   setInterval → currentDataIndex++ → More data displayed
   ```

### Key Concepts Summary

**Separation of Concerns:**
- Python handles physics (CPU-intensive calculations)
- React handles UI (user interaction and visualization)
- Node.js bridges the two (child process management)

**Real-Time Updates:**
- Python simulation runs once, returns all time steps
- Frontend animates through results using intervals
- Creates illusion of real-time simulation

**Performance Optimization:**
- Canvas rendering uses requestAnimationFrame (60 FPS)
- High DPI scaling prevents blurry graphics
- Painter's algorithm for correct 3D depth

**Responsive Design:**
- Percentage-based layouts adapt to screen size
- Min/max constraints prevent breaking
- Touch events support mobile devices

**Error Handling:**
- Try-catch blocks capture errors
- stderr stream captures Python errors
- User-friendly error messages displayed

---

## Learning Path (One Week Study Plan)

**Day 1-2: Python Basics**
- Understand classes and methods
- Learn dictionary data structures
- Practice math operations (sqrt, sin, cos)

**Day 3-4: React & TypeScript**
- useState and useEffect hooks
- Event handling (onClick, onMouseMove)
- Canvas API basics

**Day 5: Physics Formulas**
- Heat transfer equations
- Pressure-volume relationships
- Material properties

**Day 6: Integration**
- How fetch API works
- Child process communication
- JSON data exchange

**Day 7: 3D Graphics**
- Rotation matrices
- Perspective projection
- Animation loops

---

## Debugging Tips

**Python Issues:**
```bash
# Test Python script directly
cd scripts
python3 physics_engine_cli.py thermal copper 500 50 1 25
```

**React Issues:**
```typescript
// Add console.log to see data flow
console.log("[v0] Simulation data:", simulationData)
```

**Canvas Issues:**
```typescript
// Check if canvas context exists
if (!ctx) {
    console.error("[v0] Canvas context not available")
    return
}
```

---

## Conclusion

This simulation platform combines physics accuracy with interactive visualization. The modular architecture allows easy addition of new materials, simulation types, or visualization modes. Understanding how data flows from user input → Python calculation → React visualization is key to extending the project.

**Note:** There is no Blender code in this project. All 3D rendering is done using HTML5 Canvas with custom JavaScript drawing functions, not external 3D modeling software.
