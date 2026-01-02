import { FiZap, FiCode, FiCpu, FiShare2 } from 'react-icons/fi'
import { useEndpoints } from '../../context/EndpointsContext'

export default function WelcomeScreen() {
  const { addEndpoint } = useEndpoints()

  const handleQuickStart = () => {
    addEndpoint({
      name: 'Get Users',
      method: 'GET',
      path: '/users',
      response: {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: [
          { id: 1, name: 'John Doe', email: 'john@example.com' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        ],
        bodyRaw: JSON.stringify([
          { id: 1, name: 'John Doe', email: 'john@example.com' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        ], null, 2),
        delay: 0,
      },
    })
  }

  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-xl">
        <div className="flex justify-center mb-6">
          <FiZap className="text-6xl text-accent animate-glow-pulse" />
        </div>

        <h2 className="text-3xl text-glow mb-4">
          Welcome to <span className="text-accent">Quick</span>Mock
        </h2>

        <p className="text-terminal-dim mb-8">
          Build mock API endpoints visually. Generate realistic data with AI.
          Test your frontend without waiting for the backend.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card text-center">
            <FiCode className="text-2xl text-primary mx-auto mb-2" />
            <h3 className="text-primary text-sm mb-1">Visual Builder</h3>
            <p className="text-terminal-dim text-xs">Define endpoints with a simple UI</p>
          </div>
          <div className="card text-center">
            <FiCpu className="text-2xl text-accent mx-auto mb-2" />
            <h3 className="text-accent text-sm mb-1">AI Generation</h3>
            <p className="text-terminal-dim text-xs">Generate mock data from descriptions</p>
          </div>
          <div className="card text-center">
            <FiShare2 className="text-2xl text-primary mx-auto mb-2" />
            <h3 className="text-primary text-sm mb-1">Share & Export</h3>
            <p className="text-terminal-dim text-xs">Export to JSON or share via URL</p>
          </div>
        </div>

        <button onClick={handleQuickStart} className="btn btn-accent text-lg px-8 py-3">
          Quick Start with Example
        </button>

        <p className="text-terminal-dim text-xs mt-4">
          or click "New Endpoint" in the sidebar
        </p>
      </div>
    </div>
  )
}
