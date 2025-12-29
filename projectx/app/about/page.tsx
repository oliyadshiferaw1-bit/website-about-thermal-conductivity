import Link from "next/link"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#1a1a1a] text-[#C8C8C8]">
      <header className="border-b border-[#C8C8C8]/20 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            Thermal <span className="text-[#7A0909]">X</span>
          </Link>
          <nav className="flex gap-6">
            <Link href="/simulation" className="hover:text-[#7A0909] transition-colors">
              Simulation
            </Link>
            <Link href="/about" className="hover:text-[#7A0909] transition-colors">
              About
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-8">About Thermal X</h1>

        <div className="space-y-6 text-[#C8C8C8]/90 leading-relaxed">
          <p>
            Thermal X is an interactive 3D physics simulation platform designed for educational and scientific
            visualization. Built with accurate physical principles, it allows users to explore thermal conductivity,
            pressure effects, and airflow interactions on real-world materials.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-[#C8C8C8]">Scientific Accuracy</h2>
          <p>
            Our simulations use real-world material constants and deterministic physics models. Each material responds
            according to its specific heat capacity, thermal expansion coefficient, and structural limits.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-[#C8C8C8]">Materials Available</h2>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>Copper Rod</li>
            <li>Pure Water</li>
            <li>Glycerin</li>
            <li>Pyrex Glass</li>
            <li>Stainless Steel</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4 text-[#C8C8C8]">Educational Purpose</h2>
          <p>
            This tool is designed for physics students, engineers, and researchers who need to visualize complex thermal
            and pressure phenomena in an intuitive, interactive way.
          </p>
        </div>
      </main>
    </div>
  )
}
