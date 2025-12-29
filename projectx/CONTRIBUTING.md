# Contributing to Thermal X

Thank you for your interest in contributing to Thermal X! We welcome contributions from the community.

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Browser/device information

### Suggesting Features

Feature requests are welcome! Please open an issue with:
- Clear description of the feature
- Use case and benefits
- Any implementation ideas

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/thermal-x.git
   cd thermal-x
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Write clean, readable code
   - Follow existing code style
   - Add comments for complex logic
   - Test your changes thoroughly

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add: Description of your changes"
   ```
   
   Commit message format:
   - `Add:` for new features
   - `Fix:` for bug fixes
   - `Update:` for updates to existing features
   - `Refactor:` for code refactoring
   - `Docs:` for documentation changes

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Open a Pull Request**
   - Provide a clear description of changes
   - Reference any related issues
   - Include screenshots/videos if UI changes

## Development Setup

### Prerequisites
- Node.js 18+
- Python 3.9+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Install Python dependencies
pip install numpy

# Run development server
npm run dev
```

### Project Structure

```
app/               # Next.js pages
components/        # React components
scripts/           # Python backend
lib/              # Utilities
```

## Code Style Guidelines

### TypeScript/React
- Use TypeScript for type safety
- Functional components with hooks
- Descriptive variable names
- Extract reusable logic into custom hooks
- Add JSDoc comments for complex functions

### Python
- Follow PEP 8 style guide
- Add docstrings to classes and functions
- Use type hints where possible
- Keep functions focused and small

### CSS/Styling
- Use Tailwind CSS utility classes
- Follow mobile-first approach
- Use semantic design tokens from globals.css
- Avoid inline styles

## Testing

Before submitting a PR, test:
- [ ] All materials render correctly
- [ ] Temperature calculations work
- [ ] 3D rotation is smooth
- [ ] Molecular view animates
- [ ] Dark mode works
- [ ] Responsive on mobile/tablet/desktop
- [ ] No console errors

## Areas for Contribution

### Good First Issues
- Add new materials to the simulation
- Improve error messages
- Add tooltips for controls
- Enhance accessibility (ARIA labels)
- Write unit tests

### Advanced Contributions
- Implement additional simulation modes
- Optimize 3D rendering performance
- Add WebGL support for more complex scenes
- Create educational tutorials
- Add data export features (CSV, PDF)

### Documentation
- Improve README
- Add code comments
- Create video tutorials
- Write blog posts about the physics

## Material Addition Guide

To add a new material:

1. **Add material properties in `scripts/physics_engine.py`:**
   ```python
   Material(
       name="Your Material",
       density=8000,  # kg/m³
       specific_heat=500,  # J/(kg·K)
       thermal_conductivity=50,  # W/(m·K)
       melting_point=1000,  # °C
       boiling_point=2500,  # °C
       thermal_expansion=0.000015  # 1/K
   )
   ```

2. **Add color in `components/simulation/canvas-3d-viewer.tsx`:**
   ```typescript
   const materialColors = {
       yourmaterial: "#YOUR_COLOR"
   }
   ```

3. **Add molecular structure in `getMolecularStructure()`:**
   ```typescript
   case "yourmaterial":
       // Define atomic structure
       addAtoms(...)
       break
   ```

4. **Update dropdown in `thermal-simulation.tsx`:**
   ```typescript
   <option value="yourmaterial">Your Material</option>
   ```

## Questions?

Feel free to open an issue with the `question` label if you need help or clarification.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help others learn and grow

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Thermal X! 🎉
