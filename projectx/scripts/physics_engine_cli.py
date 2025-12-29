#!/usr/bin/env python3
"""
Command-line interface for physics engine
Usage: python physics_engine_cli.py <mode> <material> <energy/pressure> <fan_strength> <pressure> <base_temp> [mass] [length]
"""

import sys
import json
from physics_engine import ThermalSimulation, PressureSimulation

def main():
    if len(sys.argv) < 7:
        print(json.dumps({"error": "Insufficient arguments"}))
        sys.exit(1)
    
    mode = sys.argv[1]
    material = sys.argv[2]
    thermal_energy = float(sys.argv[3])
    fan_strength = float(sys.argv[4])
    pressure = float(sys.argv[5])
    base_temp = float(sys.argv[6])
    
    mass = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
    length = float(sys.argv[8]) if len(sys.argv) > 8 else 100
    
    try:
        if mode == "thermal":
            sim = ThermalSimulation(material, base_temp=base_temp)
            result = sim.simulate(
                thermal_energy_kj=thermal_energy,
                fan_strength=fan_strength,
                time_steps=50
            )
            print(json.dumps(result, indent=2))
        elif mode == "pressure":
            sim = PressureSimulation(material)
            result = sim.simulate(
                pressure_atm=pressure,
                temperature=base_temp,
                mass=mass,
                length=length
            )
            print(json.dumps(result, indent=2))
        else:
            print(json.dumps({"error": f"Unknown mode: {mode}"}))
            sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == '__main__':
    main()
