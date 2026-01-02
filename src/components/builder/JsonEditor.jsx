import { useState, useEffect } from 'react'
import { FiCheck, FiX, FiCopy } from 'react-icons/fi'
import { useToast } from '../../context/ToastContext'

export default function JsonEditor({ value, onChange }) {
  const [isValid, setIsValid] = useState(true)
  const [error, setError] = useState('')
  const { addToast } = useToast()

  useEffect(() => {
    try {
      JSON.parse(value)
      setIsValid(true)
      setError('')
    } catch (e) {
      setIsValid(false)
      setError(e.message)
    }
  }, [value])

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(value)
      onChange(JSON.stringify(parsed, null, 2))
      addToast('JSON formatted', 'success')
    } catch (e) {
      addToast('Cannot format invalid JSON', 'error')
    }
  }

  const handleMinify = () => {
    try {
      const parsed = JSON.parse(value)
      onChange(JSON.stringify(parsed))
      addToast('JSON minified', 'success')
    } catch (e) {
      addToast('Cannot minify invalid JSON', 'error')
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(value)
    addToast('Copied to clipboard', 'success')
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center gap-1 text-xs">
          {isValid ? (
            <>
              <FiCheck className="text-primary" />
              <span className="text-primary">Valid JSON</span>
            </>
          ) : (
            <>
              <FiX className="text-red-400" />
              <span className="text-red-400">Invalid</span>
            </>
          )}
        </div>
        <div className="flex-1" />
        <button
          onClick={handleFormat}
          className="text-xs text-terminal-dim hover:text-primary"
        >
          Format
        </button>
        <button
          onClick={handleMinify}
          className="text-xs text-terminal-dim hover:text-primary"
        >
          Minify
        </button>
        <button
          onClick={handleCopy}
          className="text-xs text-terminal-dim hover:text-primary flex items-center gap-1"
        >
          <FiCopy size={12} />
          Copy
        </button>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`
          w-full h-64 px-3 py-2 rounded font-mono text-sm resize-y
          ${isValid ? 'border-dark-border' : 'border-red-500'}
        `}
        placeholder='{"key": "value"}'
        spellCheck={false}
      />

      {!isValid && error && (
        <p className="text-red-400 text-xs mt-1">{error}</p>
      )}
    </div>
  )
}
