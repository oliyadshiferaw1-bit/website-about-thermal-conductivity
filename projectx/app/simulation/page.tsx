import { SimulationEnvironment } from "@/components/simulation/simulation-environment"

export default function SimulationPage() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden overflow-y-auto bg-white dark:bg-gray-950 text-[#2a2a2a] dark:text-gray-100">
      <SimulationEnvironment />
    </div>
  )
}
