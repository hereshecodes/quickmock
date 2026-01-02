import { useState } from 'react'
import { FiX, FiCpu, FiLoader } from 'react-icons/fi'
import { useToast } from '../../context/ToastContext'

const TEMPLATES = [
  { label: 'Users', description: 'user profiles with id, name, email, avatar, and createdAt' },
  { label: 'Products', description: 'e-commerce products with id, name, price, description, category, and imageUrl' },
  { label: 'Orders', description: 'orders with id, userId, items array, total, status, and orderDate' },
  { label: 'Comments', description: 'comments with id, userId, postId, content, and timestamp' },
  { label: 'Tasks', description: 'todo tasks with id, title, completed, priority, and dueDate' },
]

export default function AIGeneratorModal({ onClose, onGenerate }) {
  const [description, setDescription] = useState('')
  const [count, setCount] = useState(5)
  const [format, setFormat] = useState('array')
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const { addToast } = useToast()

  const handleGenerate = async () => {
    if (!description.trim()) {
      addToast('Please enter a description', 'error')
      return
    }

    setLoading(true)
    setPreview(null)

    try {
      const response = await fetch('/api/generate-mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, count, format }),
      })

      const data = await response.json()

      if (data.success) {
        setPreview(data.data)
      } else if (data.raw) {
        // Claude returned non-JSON, show raw for manual editing
        addToast('Generated text - may need manual adjustment', 'info')
        try {
          setPreview(JSON.parse(data.raw))
        } catch {
          addToast(data.error || 'Failed to generate valid JSON', 'error')
        }
      } else {
        addToast(data.error || 'Failed to generate mock data', 'error')
      }
    } catch (err) {
      addToast('Network error: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleUseData = () => {
    if (preview) {
      onGenerate(preview)
    }
  }

  const handleTemplateClick = (template) => {
    setDescription(template.description)
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-card border border-dark-border rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <div className="flex items-center gap-2">
            <FiCpu className="text-accent" />
            <h2 className="text-primary text-lg">Generate Mock Data with AI</h2>
          </div>
          <button onClick={onClose} className="text-terminal-dim hover:text-primary">
            <FiX size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-auto flex-1">
          <div className="mb-4">
            <label className="block text-terminal-dim text-xs mb-2">
              Describe what data you need:
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., user profiles with realistic names, emails, and avatars"
              className="w-full h-24 px-3 py-2 rounded text-sm resize-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-terminal-dim text-xs mb-2">Quick templates:</label>
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.map(template => (
                <button
                  key={template.label}
                  onClick={() => handleTemplateClick(template)}
                  className="text-xs px-3 py-1 border border-dark-border rounded hover:border-primary hover:text-primary transition-colors"
                >
                  {template.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-terminal-dim text-xs mb-1">Number of items</label>
              <input
                type="number"
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded text-sm"
                min="1"
                max="50"
              />
            </div>
            <div>
              <label className="block text-terminal-dim text-xs mb-1">Format</label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={format === 'array'}
                    onChange={() => setFormat('array')}
                    className="accent-primary"
                  />
                  Array
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={format === 'object'}
                    onChange={() => setFormat('object')}
                    className="accent-primary"
                  />
                  Object
                </label>
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !description.trim()}
            className="btn btn-accent w-full flex items-center justify-center gap-2 mb-4"
          >
            {loading ? (
              <>
                <FiLoader className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FiCpu />
                Generate
              </>
            )}
          </button>

          {/* Preview */}
          {preview && (
            <div>
              <label className="block text-terminal-dim text-xs mb-2">Preview:</label>
              <pre className="bg-dark border border-dark-border rounded p-3 text-xs overflow-auto max-h-48 text-primary">
                {JSON.stringify(preview, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 p-4 border-t border-dark-border">
          <button onClick={onClose} className="btn">
            Cancel
          </button>
          <button
            onClick={handleUseData}
            disabled={!preview}
            className="btn btn-accent"
          >
            Use This Data
          </button>
        </div>
      </div>
    </div>
  )
}
