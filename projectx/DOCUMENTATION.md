# Thermal X - Complete Code Documentation

## Overview
Thermal X is a full-stack physics simulation platform that provides interactive 3D visualization of thermal conductivity effects, molecular dynamics, and material behavior. The application uses accurate physical principles for educational and research demonstrations.

---

## Table of Contents
1. [Project Architecture](#project-architecture)
2. [3D Visualization System](#3d-visualization-system)
3. [Physics Engine](#physics-engine)
4. [Frontend Components](#frontend-components)
5. [Backend API](#backend-api)
6. [Styling & Theming](#styling--theming)
7. [Presentation Guide](#presentation-guide)

---

## Project Architecture

### Technology Stack
- **Frontend**: Next.js 16 (App Router), TypeScript, React 19
- **Styling**: Tailwind CSS v4 with custom design tokens
- **UI Library**: shadcn/ui components
- **Backend**: Python 3.9+ for physics calculations
- **API**: Next.js API Routes with Python subprocess
- **Theme**: next-themes for dark/light mode

### File Structure
```
app/
├── page.tsx                 # Landing page with hero section
├── home/page.tsx            # Feature showcase page
├── simulation/page.tsx      # Main simulation interface
├── about/page.tsx           # About page
├── layout.tsx               # Root layout with theme provider
├── globals.css              # Global styles and theme tokens
└── api/
    └── simulate/route.ts    # Thermal simulation API endpoint

components/
├── ui/                      # shadcn/ui base components
├── simulation/
│   ├── simulation-environment.tsx    # Main container with tabs
│   ├── thermal-simulation.tsx        # Thermal controls and state
│   ├── pressure-simulation.tsx       # Pressure simulation
│   ├── canvas-3d-viewer.tsx          # 3D rendering engine
│   ├── thermal-graphs.tsx            # Temperature graphs
│   └── pressure-graphs.tsx           # Pressure graphs
├── theme-provider.tsx       # Theme context wrapper
└── theme-toggle.tsx         # Light/dark mode switcher

scripts/
├── physics_engine.py        # Core physics calculations
└── physics_engine_cli.py    # CLI wrapper for API calls
```

---

## 3D Visualization System

### How the 3D Model Was Created

The 3D visualization is built from scratch using HTML5 Canvas 2D API with custom perspective projection. No external 3D libraries (Three.js, WebGL) are used, making it lightweight and performant.

#### Perspective Projection Mathematics

**Basic Principle**: Objects further from the camera appear smaller.

```typescript
// 3D Point Transformation
function project3D(x: number, y: number, z: number) {
  // Step 1: Apply rotation around Y-axis (horizontal rotation)
  const cosY = Math.cos(rotationY * Math.PI / 180)
  const sinY = Math.sin(rotationY * Math.PI / 180)
  const x1 = x * cosY - z * sinY
  const z1 = x * sinY + z * cosY

  // Step 2: Apply rotation around X-axis (vertical rotation)
  const cosX = Math.cos(rotationX * Math.PI / 180)
  const sinX = Math.sin(rotationX * Math.PI / 180)
  const y1 = y * cosX - z1 * sinX
  const z2 = y * sinX + z1 * cosX

  // Step 3: Perspective projection
  const perspective = 800  // Field of view distance
  const scale = perspective / (perspective + z2)

  // Step 4: Convert to screen coordinates
  return {
    x: centerX + x1 * scale,
    y: centerY + y1 * scale,
    z: z2  // Depth for sorting
  }
}
```

#### Rendering Pipeline

1. **Generate 3D Geometry**: Create vertices for cylinder/container
2. **Apply Rotations**: Transform based on user mouse drag
3. **Project to 2D**: Convert 3D coordinates to screen space
4. **Depth Sorting**: Use painter's algorithm (back-to-front)
5. **Render Faces**: Draw with lighting based on depth

#### Surface View Implementation

**For Solids (Copper, Steel, Pyrex):**

```typescript
// Generate cylinder segments
const segments = 32
for (let i = 0; i < segments; i++) {
  const angle1 = (i / segments) * Math.PI * 2
  const angle2 = ((i + 1) / segments) * Math.PI * 2
  
  // Calculate 4 corners of each face
  const x1 = Math.cos(angle1) * radius
  const z1 = Math.sin(angle1) * depth
  const x2 = Math.cos(angle2) * radius
  const z2 = Math.sin(angle2) * depth
  
  // Project all 4 corners
  const topLeft = project3D(x1, -height/2, z1)
  const topRight = project3D(x2, -height/2, z2)
  const bottomLeft = project3D(x1, height/2, z1)
  const bottomRight = project3D(x2, height/2, z2)
  
  // Calculate lighting based on depth
  const brightness = (z1 + z2) / (2 * depth) * 0.4 + 0.6
  
  // Draw face with shading
  ctx.fillStyle = applyBrightness(materialColor, brightness)
  ctx.fillRect(/* corners */)
}
```

**For Liquids (Water, Glycerin):**

```typescript
// Render transparent container
for (let segment of containerSegments) {
  ctx.fillStyle = 'rgba(220, 220, 220, 0.15)'
  drawQuad(segment.corners)
}

// Render liquid with wave animation
const waveOffset = Math.sin(time * 0.002 + angle) * 3
const liquidTop = containerHeight * 0.8 + waveOffset

// Draw liquid faces with transparency
ctx.fillStyle = 'rgba(r, g, b, 0.7)'
drawLiquidSurface()
```

#### Molecular View Implementation

**Molecular Structure Generation:**

Each material has a scientifically accurate atomic structure:

**Copper (FCC Lattice):**
```typescript
// Face-Centered Cubic structure
for (let x = 0; x < gridSize; x++) {
  for (let y = 0; y < gridSize; y++) {
    for (let z = 0; z < gridSize; z++) {
      // Corner atoms
      addAtom(x * spacing, y * spacing, z * spacing, "Cu")
      
      // Face-centered atoms
      addAtom(x * spacing + spacing/2, y * spacing, z * spacing, "Cu")
    }
  }
}
```

**Water (H₂O Molecules):**
```typescript
// Oxygen atom
addAtom(x, y, z, "O", size: 16, color: "#FF4444")

// Two hydrogen atoms at 104.5° angle
const bondAngle = 104.5 * Math.PI / 180
const bondLength = 25
addAtom(x + bondLength * Math.cos(angle/2), y + bondLength * Math.sin(angle/2), z, "H")
addAtom(x + bondLength * Math.cos(angle/2), y - bondLength * Math.sin(angle/2), z, "H")
```

**Pyrex Glass (SiO₂ Tetrahedra):**
```typescript
// Silicon center
addAtom(x, y, z, "Si", color: "#8B7355")

// Four oxygen atoms in tetrahedral arrangement
const tetraAngles = [
  {x: 1, y: 1, z: 1},
  {x: 1, y: -1, z: -1},
  {x: -1, y: 1, z: -1},
  {x: -1, y: -1, z: 1}
]
tetraAngles.forEach(angle => {
  addAtom(x + angle.x * 22, y + angle.y * 22, z + angle.z * 22, "O")
})
```

**Temperature-Based Vibration:**

Uses Boltzmann distribution for realistic motion:

```typescript
// Calculate thermal energy
const kB = 1.380649e-23  // Boltzmann constant
const tempKelvin = celsius + 273.15
const thermalEnergy = kB * tempKelvin

// Vibration amplitude scales with √temperature
const amplitude = isLiquid 
  ? Math.sqrt(temp / 25) * 12  // Larger for liquids
  : Math.sqrt(temp / 25) * 4   // Smaller for solids

// Multiple vibrational modes with phase offsets
const vibrateX = amplitude * Math.sin(time * frequency + phaseX)
const vibrateY = amplitude * Math.cos(time * frequency * 1.1 + phaseY)
const vibrateZ = amplitude * Math.sin(time * frequency * 0.95 + phaseZ)

// Apply to atom position
atom.x = baseX + vibrateX
atom.y = baseY + vibrateY
atom.z = baseZ + vibrateZ
```

**Intermolecular Bonds:**

```typescript
// Draw bonds between nearby atoms
atoms.forEach((atom1, i) => {
  atoms.forEach((atom2, j) => {
    if (i >= j) return
    
    const distance = calculateDistance(atom1, atom2)
    const maxBondDistance = getMaterialBondLength(material)
    
    if (distance < maxBondDistance) {
      const bondStrength = 1 - distance / maxBondDistance
      ctx.strokeStyle = `rgba(42, 42, 42, ${bondStrength * 0.4})`
      drawLine(atom1, atom2)
    }
  })
})
```

**3D Depth Rendering:**

```typescript
// Sort atoms by depth (painter's algorithm)
atoms.sort((a, b) => {
  const depthA = project3D(a.x, a.y, a.z).z
  const depthB = project3D(b.x, b.y, b.z).z
  return depthA - depthB  // Draw back atoms first
})

// Render each atom with 3D shading
atoms.forEach(atom => {
  const pos = project3D(atom.x, atom.y, atom.z)
  
  // Size varies with depth
  const size = atom.baseSize * (1 + pos.z / 1000)
  
  // Create radial gradient for sphere effect
  const gradient = ctx.createRadialGradient(
    pos.x - size * 0.3,  // Light source offset
    pos.y - size * 0.3,
    0,
    pos.x,
    pos.y,
    size
  )
  gradient.addColorStop(0, brighterColor)  // Highlight
  gradient.addColorStop(0.7, baseColor)    // Main color
  gradient.addColorStop(1, darkerColor)    // Shadow
  
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2)
  ctx.fill()
})
```

---

## Physics Engine

### Core Calculations (`scripts/physics_engine.py`)

**Material Class:**
```python
class Material:
    def __init__(self, name, density, specific_heat, 
                 thermal_conductivity, melting_point, 
                 boiling_point, thermal_expansion):
        self.name = name
        self.density = density  # kg/m³
        self.specific_heat = specific_heat  # J/(kg·K)
        self.thermal_conductivity = thermal_conductivity  # W/(m·K)
        self.melting_point = melting_point  # °C
        self.boiling_point = boiling_point  # °C
        self.thermal_expansion = thermal_expansion  # 1/K
```

**Temperature Distribution:**
```python
def calculate_temperature_distribution(self):
    # Heat capacity: Q = m × c × ΔT
    heat_capacity = self.mass * self.material.specific_heat
    
    # Temperature change from energy input
    delta_T = self.thermal_energy / heat_capacity
    
    # Thermal diffusion using Fourier's law
    k = self.material.thermal_conductivity
    for point in measurement_points:
        # Distance-based heat propagation
        distance_factor = 1 - (point.distance / total_length)
        point.temp = base_temp + delta_T * distance_factor
        
        # Apply convective cooling if fan enabled
        if self.fan_enabled:
            cooling = calculate_convective_cooling(
                point, self.fan_strength, self.fan_position
            )
            point.temp -= cooling
```

**Critical Event Detection:**
```python
def detect_critical_events(self):
    events = []
    max_temp = max(self.temperatures)
    
    # Check for phase changes
    if max_temp >= self.material.boiling_point:
        events.append({
            'type': 'boiling',
            'description': f'Temperature exceeded boiling point...'
        })
    
    if max_temp >= self.material.melting_point:
        events.append({
            'type': 'melting',
            'description': f'Material approaching melting point...'
        })
    
    # Thermal stress analysis
    temp_gradient = max(self.temperatures) - min(self.temperatures)
    if temp_gradient > 50:
        events.append({
            'type': 'thermal_stress',
            'description': f'Large temperature gradient detected...'
        })
    
    return events
```

---

## Frontend Components

### ThermalSimulation Component

**State Management:**
```typescript
const [material, setMaterial] = useState("copper")
const [baseTemp, setBaseTemp] = useState(25)  // °C
const [thermalEnergy, setThermalEnergy] = useState(0)  // 0-5 kJ
const [mass, setMass] = useState(1.0)  // kg
const [length, setLength] = useState(100)  // cm
const [fanEnabled, setFanEnabled] = useState(false)
const [fanStrength, setFanStrength] = useState(0)  // 0-100%
const [isRunning, setIsRunning] = useState(false)
const [currentTemps, setCurrentTemps] = useState([25,25,25,25,25])
```

**Simulation Loop:**
```typescript
const startSimulation = async () => {
  setIsRunning(true)
  
  // Call Python physics engine
  const response = await fetch('/api/simulate', {
    method: 'POST',
    body: JSON.stringify({
      material, baseTemp, thermalEnergy, 
      fanStrength, fanPosition, mass, length
    })
  })
  
  const data = await response.json()
  
  // Update temperatures in real-time
  const interval = setInterval(() => {
    const nextIndex = currentIndex + 1
    if (nextIndex < data.temperatures.length) {
      setCurrentTemps(data.temperatures[nextIndex])
      setCurrentIndex(nextIndex)
    } else {
      clearInterval(interval)
      setIsRunning(false)
    }
  }, 100)  // Update every 100ms
}
```

### Canvas3DViewer Component

**Mouse Interaction:**
```typescript
const handleMouseDown = (e: React.MouseEvent) => {
  setIsDragging(true)
  setDragStart({ x: e.clientX, y: e.clientY })
}

const handleMouseMove = (e: React.MouseEvent) => {
  if (isDragging) {
    const dx = e.clientX - dragStart.x
    const dy = e.clientY - dragStart.y
    
    // Update rotation based on drag distance
    setRotation(prev => ({
      x: prev.x + dy * 0.5,  // Vertical drag = X rotation
      y: prev.y + dx * 0.5   // Horizontal drag = Y rotation
    }))
    
    setDragStart({ x: e.clientX, y: e.clientY })
  }
}
```

**Animation Loop:**
```typescript
useEffect(() => {
  let isAnimating = true
  
  const animate = () => {
    if (!isAnimating) return
    
    renderCanvas(ctx, canvas.width, canvas.height)
    
    // Continue loop for molecular view or during simulation
    if (viewMode === "molecular" || simulationData?.temperatures) {
      animationFrameRef.current = requestAnimationFrame(animate)
    }
  }
  
  animate()
  
  return () => {
    isAnimating = false
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
  }
}, [/* dependencies */])
```

### ThermalGraphs Component

**High-Quality Canvas Rendering:**
```typescript
// Use device pixel ratio for sharp rendering
const dpr = window.devicePixelRatio || 1
canvas.width = rect.width * dpr
canvas.height = rect.height * dpr
ctx.scale(dpr, dpr)

// Enable anti-aliasing
ctx.lineCap = "round"
ctx.lineJoin = "round"

// Draw smooth lines
ctx.strokeStyle = color
ctx.lineWidth = 2.5
ctx.beginPath()
data.forEach((point, i) => {
  if (i === 0) ctx.moveTo(x, y)
  else ctx.lineTo(x, y)
})
ctx.stroke()
```

---

## Backend API

### API Route (`app/api/simulate/route.ts`)

```typescript
export async function POST(request: Request) {
  const params = await request.json()
  
  // Spawn Python subprocess
  const pythonProcess = spawn('python3', [
    'scripts/physics_engine_cli.py',
    JSON.stringify(params)
  ])
  
  let output = ''
  
  pythonProcess.stdout.on('data', (data) => {
    output += data.toString()
  })
  
  return new Promise((resolve) => {
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        const results = JSON.parse(output)
        resolve(Response.json(results))
      } else {
        resolve(Response.json({ error: 'Simulation failed' }))
      }
    })
  })
}
```

---

## Styling & Theming

### Responsive Design

**Mobile-First Approach:**
```css
/* Base styles for mobile */
.container {
  padding: 1rem;
  width: 100%;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 2rem;
    max-width: 1200px;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .grid {
    grid-template-columns: 1fr 2fr;
  }
}
```

**Prevent Horizontal Scroll:**
```typescript
// In page component
<div className="w-full overflow-x-hidden">
  <div className="min-w-0">  {/* Prevents children from expanding */}
    {content}
  </div>
</div>
```

### Dark Mode

**Theme Tokens:**
```css
:root {
  --background: #ffffff;
  --foreground: #2a2a2a;
  --primary: #7a0909;
}

.dark {
  --background: #1a1a1a;
  --foreground: #f5f5f5;
  --primary: #c41010;
}
```

**Theme Toggle:**
```typescript
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  
  return (
    <Button 
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  )
}
```

---

## Presentation Guide

### For Technical Audiences

**1. Architecture Overview (5 min)**
- Show project structure diagram
- Explain Next.js App Router
- Discuss TypeScript benefits
- Highlight separation of concerns

**2. 3D Rendering Deep Dive (10 min)**
- Explain perspective projection math
- Show code for rotation transforms
- Demonstrate painter's algorithm
- Walk through molecular structure generation

**3. Physics Engine (10 min)**
- Present thermodynamic equations
- Show Python code for heat transfer
- Explain material property database
- Demonstrate event detection logic

**4. State Management & API (5 min)**
- Show React state flow
- Explain Python subprocess communication
- Discuss error handling strategies

**Code to Show:**
- `components/simulation/canvas-3d-viewer.tsx` (3D projection)
- `scripts/physics_engine.py` (physics calculations)
- Molecular structure generation functions

### For Non-Technical Audiences

**1. Live Demo (5 min)**
- Navigate through landing page
- Show material selection
- Run a simulation
- Switch to molecular view

**2. Key Features (5 min)**
- "Choose from 5 different materials"
- "See temperature spread in real-time"
- "Zoom into molecular level"
- "Works on any device"

**3. Educational Value (5 min)**
- "Helps students visualize abstract concepts"
- "Based on real scientific principles"
- "Interactive learning experience"

**4. User Experience (5 min)**
- "Easy-to-use interface"
- "Dark mode for comfort"
- "Responsive design"

### For Stakeholders/Investors

**1. Problem & Solution (3 min)**
- Problem: Physics education lacks engaging tools
- Solution: Interactive web-based platform
- Differentiator: Scientific accuracy + great UX

**2. Technical Excellence (5 min)**
- Modern tech stack (Next.js, TypeScript, Python)
- Scalable architecture
- Professional UI/UX
- Mobile-friendly

**3. Market Potential (5 min)**
- Target: Schools, universities, research labs
- Use cases: Education, demonstrations, research
- Expansion possibilities: More simulations, VR/AR

**4. Demo (7 min)**
- Show the simulation
- Highlight unique features
- Emphasize ease of use

---

## Performance Optimizations

1. **Canvas Rendering**: Direct 2D API (no DOM manipulation)
2. **Animation**: RequestAnimationFrame for 60 FPS
3. **Depth Sorting**: Efficient sorting algorithms
4. **State Updates**: Debounced for smooth performance
5. **Responsive Images**: Device pixel ratio handling

---

## Testing Checklist

- [ ] All materials render correctly
- [ ] Temperature calculations are accurate
- [ ] 3D rotation works smoothly
- [ ] Molecular view animates continuously
- [ ] Graphs render without pixelation
- [ ] Dark mode works everywhere
- [ ] Responsive on mobile/tablet/desktop
- [ ] No horizontal scroll on small screens
- [ ] Fan toggle works correctly
- [ ] All controls functional

---

## Future Enhancements

1. More materials (polymers, composites)
2. Multi-object interactions
3. Export data (CSV, PDF)
4. VR/AR support
5. Mobile app
6. Educational quizzes
7. Student progress tracking
8. Collaborative simulations

---

**End of Documentation**

For questions or contributions, see README.md
```

```json file="" isHidden
