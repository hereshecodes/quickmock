import { useState } from 'react'
import { FiDownload, FiUpload, FiShare2, FiZap } from 'react-icons/fi'
import { useEndpoints } from '../../context/EndpointsContext'
import { useToast } from '../../context/ToastContext'
import ExportModal from '../ui/ExportModal'

export default function Navbar() {
  const { configuration } = useEndpoints()
  const { addToast } = useToast()
  const [showExport, setShowExport] = useState(false)

  const handleShare = () => {
    const encoded = btoa(JSON.stringify(configuration))
    if (encoded.length > 2000) {
      addToast('Configuration too large to share via URL', 'error')
      return
    }
    const url = `${window.location.origin}?config=${encoded}`
    navigator.clipboard.writeText(url)
    addToast('Share URL copied to clipboard!', 'success')
  }

  return (
    <>
      <nav className="border-b border-dark-border bg-dark-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FiZap className="text-2xl text-accent" />
            <h1 className="text-xl text-glow">
              <span className="text-accent">Quick</span>
              <span className="text-primary">Mock</span>
            </h1>
            <span className="text-terminal-dim text-sm ml-4">
              {configuration.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowExport(true)}
              className="btn flex items-center gap-2 text-sm"
              title="Export configuration"
            >
              <FiDownload />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              onClick={handleShare}
              className="btn btn-accent flex items-center gap-2 text-sm"
              title="Share configuration"
            >
              <FiShare2 />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </nav>

      {showExport && <ExportModal onClose={() => setShowExport(false)} />}
    </>
  )
}
