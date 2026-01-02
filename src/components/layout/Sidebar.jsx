import { FiPlus, FiTrash2 } from 'react-icons/fi'
import { useEndpoints } from '../../context/EndpointsContext'

const METHOD_COLORS = {
  GET: 'text-primary',
  POST: 'text-accent',
  PUT: 'text-blue-400',
  PATCH: 'text-purple-400',
  DELETE: 'text-red-400',
}

export default function Sidebar() {
  const { endpoints, selectedEndpointId, addEndpoint, selectEndpoint, deleteEndpoint } = useEndpoints()

  const handleAddEndpoint = () => {
    addEndpoint({
      name: `Endpoint ${endpoints.length + 1}`,
      method: 'GET',
      path: '/example',
    })
  }

  const handleDelete = (e, id) => {
    e.stopPropagation()
    if (confirm('Delete this endpoint?')) {
      deleteEndpoint(id)
    }
  }

  return (
    <aside className="w-64 border-r border-dark-border bg-dark flex flex-col">
      <div className="p-4 border-b border-dark-border">
        <button
          onClick={handleAddEndpoint}
          className="btn w-full flex items-center justify-center gap-2"
        >
          <FiPlus />
          New Endpoint
        </button>
      </div>

      <div className="flex-1 overflow-auto p-2">
        {endpoints.length === 0 ? (
          <div className="text-terminal-dim text-sm text-center py-8">
            No endpoints yet.<br />
            Click "New Endpoint" to start.
          </div>
        ) : (
          <ul className="space-y-1">
            {endpoints.map(endpoint => (
              <li key={endpoint.id}>
                <button
                  onClick={() => selectEndpoint(endpoint.id)}
                  className={`
                    w-full text-left px-3 py-2 rounded border transition-all
                    flex items-center gap-2 group
                    ${selectedEndpointId === endpoint.id
                      ? 'border-primary bg-dark-card shadow-terminal-sm'
                      : 'border-transparent hover:border-dark-border hover:bg-dark-card'
                    }
                  `}
                >
                  <span className={`text-xs font-bold ${METHOD_COLORS[endpoint.method] || 'text-primary'}`}>
                    {endpoint.method}
                  </span>
                  <span className="flex-1 truncate text-sm">
                    {endpoint.path}
                  </span>
                  <button
                    onClick={(e) => handleDelete(e, endpoint.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                    title="Delete endpoint"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-4 border-t border-dark-border text-xs text-terminal-dim">
        {endpoints.length} endpoint{endpoints.length !== 1 ? 's' : ''}
      </div>
    </aside>
  )
}
