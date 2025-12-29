"""
Physics Engine for Thermal and Pressure Simulations
Educational-grade accuracy using real material properties
"""

import math

class MaterialProperties:
    """Real-world material constants"""
    
    MATERIALS = {
        'copper': {
            'specific_heat': 385,  # J/(kg·K)
            'density': 8960,  # kg/m³
            'thermal_conductivity': 401,  # W/(m·K)
            'thermal_expansion': 16.5e-6,  # 1/K
            'melting_point': 1085,  # °C
            'boiling_point': 2562,  # °C
            'bulk_modulus': 140e9,  # Pa
        },
        'water': {
            'specific_heat': 4186,
            'density': 1000,
            'thermal_conductivity': 0.6,
            'thermal_expansion': 207e-6,
            'melting_point': 0,
            'boiling_point': 100,
            'bulk_modulus': 2.2e9,
        },
        'glycerin': {
            'specific_heat': 2400,
            'density': 1260,
            'thermal_conductivity': 0.29,
            'thermal_expansion': 500e-6,
            'melting_point': 18,
            'boiling_point': 290,
            'bulk_modulus': 4.35e9,
        },
        'pyrex': {
            'specific_heat': 750,
            'density': 2230,
            'thermal_conductivity': 1.14,
            'thermal_expansion': 3.3e-6,
            'melting_point': 821,
            'boiling_point': 1400,
            'bulk_modulus': 37e9,
            'fracture_threshold': 200,  # °C temperature difference
        },
        'steel': {
            'specific_heat': 500,
            'density': 7850,
            'thermal_conductivity': 50,
            'thermal_expansion': 12e-6,
            'melting_point': 1370,
            'boiling_point': 2750,
            'bulk_modulus': 160e9,
        }
    }


class ThermalSimulation:
    """Thermal conductivity and convection simulation"""
    
    def __init__(self, material, base_temp=25):
        self.material = material
        self.props = MaterialProperties.MATERIALS[material]
        self.base_temp = base_temp
        self.ambient_temp = 25
        
    def simulate(self, thermal_energy_kj, fan_strength, time_steps=50):
        """
        Simulate thermal evolution over time
        
        Args:
            thermal_energy_kj: Total thermal energy input in kJ
            fan_strength: Fan strength 0-100%
            time_steps: Number of simulation steps
            
        Returns:
            dict with temperature data and detected events
        """
        dt = 0.5  # time step in seconds
        mass = 1.0  # kg (simplified)
        surface_area = 0.1  # m²
        
        # Convection coefficient enhanced by fan
        h = 10 * (1 + fan_strength / 100)  # W/(m²·K)
        
        temperatures = []
        events = []
        current_temp = self.base_temp
        
        for step in range(time_steps):
            # Energy input per step
            energy_input = (thermal_energy_kj * 1000) / time_steps  # J
            
            # Temperature increase from energy input
            temp_increase = energy_input / (mass * self.props['specific_heat'])
            
            # Heat loss via convection (Newton's law of cooling)
            heat_loss = h * surface_area * (current_temp - self.ambient_temp) * dt
            temp_decrease = heat_loss / (mass * self.props['specific_heat'])
            
            # Update temperature
            current_temp = current_temp + temp_increase - temp_decrease
            
            # 5 spatial points with temperature gradient
            point_temps = {
                'point1': current_temp * 1.1,  # Hottest
                'point2': current_temp * 1.05,
                'point3': current_temp,  # Center
                'point4': current_temp * 0.95,
                'point5': current_temp * 0.9,  # Coolest (near fan)
            }
            
            temperatures.append({
                'time': step * dt,
                **point_temps,
                'avg_temp': current_temp
            })
            
            # Event detection
            events.extend(self._detect_events(point_temps, current_temp, step * dt))
        
        return {
            'temperatures': temperatures,
            'events': events,
            'final_temp': current_temp
        }
    
    def _detect_events(self, point_temps, avg_temp, time):
        """Detect critical physical events"""
        events = []
        
        # Boiling
        if avg_temp >= self.props['boiling_point']:
            events.append({
                'type': 'boiling',
                'time': time,
                'temp': avg_temp,
                'description': f"Material reached boiling point at {avg_temp:.1f}°C"
            })
        
        # Melting
        if avg_temp >= self.props['melting_point'] and self.material != 'water':
            events.append({
                'type': 'melting',
                'time': time,
                'temp': avg_temp,
                'description': f"Material reached melting point at {avg_temp:.1f}°C"
            })
        
        # Thermal stress fracture (Pyrex)
        if self.material == 'pyrex':
            temp_gradient = point_temps['point1'] - point_temps['point5']
            if temp_gradient > self.props.get('fracture_threshold', float('inf')):
                events.append({
                    'type': 'fracture',
                    'time': time,
                    'gradient': temp_gradient,
                    'description': f"Thermal stress fracture: gradient {temp_gradient:.1f}°C"
                })
        
        return events


class PressureSimulation:
    """Pressure effects and deformation simulation"""
    
    def __init__(self, material):
        self.material = material
        self.props = MaterialProperties.MATERIALS[material]
        
    def simulate(self, pressure_atm, temperature=25, mass=1.0, length=100):
        """
        Simulate pressure-temperature relationship and detect rupture
        
        Args:
            pressure_atm: Applied pressure in atmospheres
            temperature: Temperature in Celsius
            mass: Mass in kg
            length: Length in cm
            
        Returns:
            dict with pressure-volume data and events
        """
        # Convert units
        pressure_pa = pressure_atm * 101325  # Pascals
        temp_kelvin = temperature + 273.15
        diameter_cm = 5
        diameter_m = diameter_cm / 100
        length_m = length / 100
        
        # Calculate initial volume (cylinder)
        volume_initial = math.pi * (diameter_m / 2) ** 2 * length_m  # m³
        
        # Thermal expansion
        thermal_expansion_coeff = self.props['thermal_expansion']
        temp_change = temperature - 25  # From room temp
        thermal_volume_change = volume_initial * thermal_expansion_coeff * temp_change
        volume_after_thermal = volume_initial + thermal_volume_change
        
        # Pressure compression: ΔV/V₀ = -ΔP/K
        bulk_modulus = self.props['bulk_modulus']
        pressure_change = pressure_pa - 101325  # From atmospheric
        compression_ratio = -pressure_change / bulk_modulus
        volume_after_pressure = volume_after_thermal * (1 + compression_ratio)
        
        # Calculate stress
        cross_section_area = math.pi * (diameter_m / 2) ** 2
        stress_mpa = pressure_pa / 1e6  # Convert to MPa
        
        # Time series data
        time_steps = 50
        pressure_history = []
        volume_history = []
        stress_history = []
        
        for step in range(time_steps):
            t = step / time_steps
            current_pressure = 1 + (pressure_atm - 1) * t
            current_volume = volume_initial + (volume_after_pressure - volume_initial) * t
            current_stress = stress_mpa * t
            
            pressure_history.append(current_pressure)
            volume_history.append(current_volume * 1000)  # Convert to liters
            stress_history.append(current_stress)
        
        events = []
        
        # Detect rupture/burst
        yield_strength = self.props.get('bulk_modulus', 1e9) / 1e7  # Approximate yield in MPa
        if stress_mpa > yield_strength:
            events.append({
                'type': 'rupture',
                'pressure': pressure_atm,
                'stress': stress_mpa,
                'description': f"⚠️ MATERIAL RUPTURE! Stress ({stress_mpa:.1f} MPa) exceeded yield strength ({yield_strength:.1f} MPa)"
            })
        
        # High temperature warning
        if temperature > self.props.get('melting_point', 1000) * 0.8:
            events.append({
                'type': 'thermal_warning',
                'temperature': temperature,
                'description': f"⚠️ High temperature warning: {temperature}°C approaching melting point"
            })
        
        # Excessive deformation
        volume_change_percent = abs((volume_after_pressure - volume_initial) / volume_initial) * 100
        if volume_change_percent > 5:
            events.append({
                'type': 'deformation',
                'change': volume_change_percent,
                'description': f"Significant deformation: {volume_change_percent:.2f}% volume change"
            })
        
        # Boiling under pressure (for liquids)
        if self.material in ['water', 'glycerin']:
            # Clausius-Clapeyron: higher pressure increases boiling point
            boiling_point_adjusted = self.props['boiling_point'] + (pressure_atm - 1) * 10
            if temperature > boiling_point_adjusted:
                events.append({
                    'type': 'boiling',
                    'temperature': temperature,
                    'description': f"⚠️ Material boiling at {temperature}°C (adjusted boiling point: {boiling_point_adjusted:.1f}°C)"
                })
        
        return {
            'initial_volume': volume_initial * 1000,  # liters
            'final_volume': max(0.01, volume_after_pressure * 1000),
            'thermal_expansion': thermal_volume_change * 1000,
            'compression': compression_ratio,
            'stress': stress_mpa,
            'deformation_ratio': volume_after_pressure / volume_initial,
            'pressure_history': pressure_history,
            'volume_history': volume_history,
            'stress_history': stress_history,
            'events': events,
            'ruptured': stress_mpa > yield_strength
        }


def main():
    """Test the physics engine"""
    print("=== Thermal Simulation Test ===")
    sim = ThermalSimulation('copper', base_temp=25)
    result = sim.simulate(thermal_energy_kj=500, fan_strength=50)
    print(f"Final temperature: {result['final_temp']:.1f}°C")
    print(f"Events detected: {len(result['events'])}")
    
    print("\n=== Pressure Simulation Test ===")
    psim = PressureSimulation('water')
    presult = psim.simulate(pressure_atm=5)
    print(f"Volume change: {(presult['deformation_ratio'] - 1) * 100:.2f}%")
    print(f"Events detected: {len(presult['events'])}")


if __name__ == '__main__':
    main()
