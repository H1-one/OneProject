import { useState } from 'react'
import OrgChart from './components/OrgChart'
import Dashboard from './components/Dashboard'
import { LayoutDashboard, Network } from 'lucide-react'

function App() {
  const [view, setView] = useState('chart') // 'chart' | 'dashboard'

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white font-sans selection:bg-blue-500/30">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-white/10 px-8 py-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Network size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            OrgVision
          </h1>
        </div>

        <div className="flex bg-gray-800 p-1 rounded-lg border border-white/10">
          <button
            onClick={() => setView('chart')}
            className={`
              flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
              ${view === 'chart'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white hover:bg-white/5'}
            `}
          >
            <Network size={16} className="mr-2" />
            조직도
          </button>
          <button
            onClick={() => setView('dashboard')}
            className={`
              flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
              ${view === 'dashboard'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white hover:bg-white/5'}
            `}
          >
            <LayoutDashboard size={16} className="mr-2" />
            대시보드
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-20 min-h-screen">
        {view === 'chart' ? <OrgChart /> : <Dashboard />}
      </main>
    </div>
  )
}

export default App
