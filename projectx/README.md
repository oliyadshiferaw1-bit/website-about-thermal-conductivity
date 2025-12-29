# Thermal X - Physics Simulation Platform

A full-stack interactive physics simulation platform that provides real-time 3D visualization of thermal conductivity effects, molecular dynamics, and material behavior under various conditions.

![Thermal X Screenshot](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Python](https://img.shields.io/badge/Python-3.9+-green?style=flat-square&logo=python)

## Features

- **Real-Time 3D Visualization**: Interactive 3D objects with temperature-based color mapping
- **Surface & Molecular Views**: Switch between macro and molecular level visualization
- **Accurate Physics Engine**: Scientific formulas based on Fourier's law and thermodynamics
- **Multiple Materials**: Copper, Water, Glycerin, Pyrex Glass, and Stainless Steel
- **Live Temperature Tracking**: 5 measurement points with real-time updates
- **Interactive Controls**: Adjustable energy input, cooling fan, mass, and dimensions
- **Data Analysis**: Real-time graphical analysis with event detection
- **Dark Mode Support**: Full theme system with light/dark modes
- **Responsive Design**: Works seamlessly on all screen sizes

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Fonts**: Poppins
- **Theme**: next-themes

### Backend
- **Language**: Python 3.9+
- **Physics Engine**: Custom implementation with NumPy
- **API**: Next.js API Routes

## Getting Started

### Prerequisites

- Node.js 18+ 
- Python 3.9+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/thermal-x.git
cd thermal-x
```

2. Install dependencies:
```bash
npm install
```

3. Install Python dependencies:
```bash
pip install numpy
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
thermal-x/
├── app/                      # Next.js App Router
│   ├── page.tsx             # Landing page
│   ├── home/                # Home page
│   ├── simulation/          # Simulation page
│   ├── about/               # About page
│   └── api/                 # API routes
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   ├── simulation/          # Simulation components
│   ├── theme-provider.tsx   # Theme context
│   └── theme-toggle.tsx     # Theme switcher
├── scripts/                 # Python backend
│   ├── physics_engine.py    # Core physics calculations
│   └── physics_engine_cli.py # CLI wrapper
└── lib/                     # Utilities
```

## Usage

### Running Simulations

1. Navigate to the **Simulation** page
2. Select a material from the dropdown
3. Adjust parameters:
   - Base Temperature (°C)
   - Thermal Energy (0-5 kJ)
   - Mass (0.1-10 kg)
   - Length (10-500 cm)
   - Optional: Enable cooling fan
4. Click **Start Simulation**
5. View real-time 3D visualization and temperature graphs

### Viewing Molecular Structure

1. During simulation, click **Molecular Level** button
2. Zoom in to see individual molecules (up to 300%)
3. Observe temperature-based molecular vibration
4. See realistic atomic structures for each material

## Physics Implementation

### Thermal Simulation

The physics engine uses scientifically accurate formulas:

**Heat Transfer Equation:**
```
Q = m × c × ΔT
```

**Fourier's Law:**
```
q = -k × A × (dT/dx)
```

**Convective Cooling:**
```
Q_conv = h × A × (T_surface - T_ambient)
```

### Materials Database

Each material includes real properties:
- Density (kg/m³)
- Specific heat capacity (J/kg·K)
- Thermal conductivity (W/m·K)
- Melting/boiling points (°C)
- Thermal expansion coefficient (1/K)

## 3D Visualization

### Surface View

The 3D renderer uses custom perspective projection:

```typescript
// Perspective transformation
const scale = fov / (fov + z)
screenX = x * scale + centerX
screenY = y * scale + centerY
```

Features:
- Painter's algorithm for depth sorting
- Real-time rotation with mouse drag
- Zoom controls (50%, 100%, 150%, 200%)
- Temperature-based color gradients
- Transparent containers for liquids

### Molecular View

Realistic molecular structures:
- **Copper**: FCC lattice structure
- **Water**: H₂O molecules with 104.5° bond angles
- **Glycerin**: C₃H₈O₃ with carbon backbone
- **Pyrex Glass**: SiO₂ tetrahedral units
- **Stainless Steel**: BCC iron with interstitial carbon

Molecular animation:
- Temperature-dependent vibration using Boltzmann distribution
- Multiple vibrational modes (3 degrees of freedom)
- Phase-shifted oscillations for realism
- Velocity vectors for liquids at high zoom

## Development

### Adding New Materials

1. Add material properties in `scripts/physics_engine.py`:
```python
Material(
    name="New Material",
    density=8000,
    specific_heat=500,
    thermal_conductivity=50,
    melting_point=1000,
    boiling_point=2500,
    thermal_expansion=0.000015
)
```

2. Add color mapping in `components/simulation/canvas-3d-viewer.tsx`

3. Add molecular structure in `getMolecularStructure()` function

### Running Tests

```bash
npm run test
```

### Building for Production

```bash
npm run build
npm run start
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Deploy automatically

### Manual Deployment

```bash
npm run build
```

Deploy the `.next` folder to your hosting provider.

## API Documentation

### POST /api/simulate

**Request:**
```json
{
  "material": "copper",
  "baseTemp": 25,
  "thermalEnergy": 2000,
  "fanStrength": 50,
  "fanPosition": { "x": 0, "y": 0 }
}
```

**Response:**
```json
{
  "temperatures": [
    { "time": 0, "point1": 25, "point2": 25, ... }
  ],
  "events": [
    { "time": 10, "type": "thermal_stress", "description": "..." }
  ]
}
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Physics formulas based on standard thermodynamics textbooks
- Material properties from engineering handbooks
- Molecular structures from chemistry databases
- UI components from shadcn/ui

## Contact

Project Link: [https://github.com/yourusername/thermal-x](https://github.com/yourusername/thermal-x)

## Roadmap

- [ ] Add more materials (metals, polymers, composites)
- [ ] Multi-object interactions
- [ ] Export simulation data (CSV/PDF)
- [ ] VR/AR support
- [ ] Mobile app version
- [ ] Educational tutorials and quizzes

---

**Built with ❤️ using Next.js, TypeScript, and Python**
