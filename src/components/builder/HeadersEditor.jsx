import { useState } from 'react'
import { FiPlus, FiTrash2 } from 'react-icons/fi'

export default function HeadersEditor({ headers, onChange }) {
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')

  const headerEntries = Object.entries(headers || {})

  const handleAdd = () => {
    if (newKey.trim()) {
      onChange({
        ...headers,
        [newKey.trim()]: newValue,
      })
      setNewKey('')
      setNewValue('')
    }
  }

  const handleRemove = (key) => {
    const updated = { ...headers }
    delete updated[key]
    onChange(updated)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAdd()
    }
  }

  return (
    <div>
      <label className="block text-terminal-dim text-xs mb-2">Headers</label>

      {headerEntries.length > 0 && (
        <div className="space-y-2 mb-3">
          {headerEntries.map(([key, value]) => (
            <div key={key} className="flex items-center gap-2">
              <span className="text-xs text-accent w-32 truncate">{key}:</span>
              <span className="text-xs text-primary flex-1 truncate">{value}</span>
              <button
                onClick={() => handleRemove(key)}
                className="text-red-400 hover:text-red-300"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Header name"
          className="flex-1 px-2 py-1 text-xs rounded"
        />
        <input
          type="text"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Value"
          className="flex-1 px-2 py-1 text-xs rounded"
        />
        <button
          onClick={handleAdd}
          className="btn text-xs px-2 py-1"
          disabled={!newKey.trim()}
        >
          <FiPlus />
        </button>
      </div>
    </div>
  )
}
