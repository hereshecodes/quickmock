import { useState } from 'react'
import { FiX, FiDownload, FiCopy, FiUpload } from 'react-icons/fi'
import { useEndpoints } from '../../context/EndpointsContext'
import { useToast } from '../../context/ToastContext'

export default function ExportModal({ onClose }) {
  const { configuration, importConfiguration } = useEndpoints()
  const { addToast } = useToast()
  const [activeTab, setActiveTab] = useState('export')
  const [importText, setImportText] = useState('')

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(configuration, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `${configuration.name.toLowerCase().replace(/\s+/g, '-')}-quickmock.json`
    link.click()

    URL.revokeObjectURL(url)
    addToast('Configuration exported!', 'success')
  }

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(configuration, null, 2))
    addToast('JSON copied to clipboard', 'success')
  }

  const handleExportOpenAPI = () => {
    const openapi = {
      openapi: '3.0.0',
      info: {
        title: configuration.name,
        version: '1.0.0',
        description: 'Generated mock API specification by QuickMock',
      },
      servers: [
        { url: configuration.baseUrl }
      ],
      paths: {},
    }

    configuration.endpoints.forEach(endpoint => {
      const path = endpoint.path
      if (!openapi.paths[path]) {
        openapi.paths[path] = {}
      }

      openapi.paths[path][endpoint.method.toLowerCase()] = {
        summary: endpoint.name,
        description: endpoint.description,
        responses: {
          [endpoint.response.statusCode]: {
            description: 'Mock response',
            content: {
              'application/json': {
                example: endpoint.response.body,
              },
            },
          },
        },
      }
    })

    const dataStr = JSON.stringify(openapi, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `${configuration.name.toLowerCase().replace(/\s+/g, '-')}-openapi.json`
    link.click()

    URL.revokeObjectURL(url)
    addToast('OpenAPI spec exported!', 'success')
  }

  const handleImport = () => {
    try {
      const config = JSON.parse(importText)
      if (!config.endpoints || !Array.isArray(config.endpoints)) {
        throw new Error('Invalid configuration format')
      }
      importConfiguration(config)
      addToast('Configuration imported!', 'success')
      onClose()
    } catch (e) {
      addToast('Invalid JSON: ' + e.message, 'error')
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImportText(e.target?.result || '')
      }
      reader.readAsText(file)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-card border border-dark-border rounded-lg w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <h2 className="text-primary text-lg">Export / Import</h2>
          <button onClick={onClose} className="text-terminal-dim hover:text-primary">
            <FiX size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-dark-border">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-3 text-sm transition-colors ${
              activeTab === 'export'
                ? 'text-primary border-b-2 border-primary'
                : 'text-terminal-dim hover:text-primary'
            }`}
          >
            Export
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-3 text-sm transition-colors ${
              activeTab === 'import'
                ? 'text-primary border-b-2 border-primary'
                : 'text-terminal-dim hover:text-primary'
            }`}
          >
            Import
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === 'export' ? (
            <div className="space-y-3">
              <button
                onClick={handleExportJSON}
                className="btn w-full flex items-center justify-center gap-2"
              >
                <FiDownload />
                Download JSON
              </button>
              <button
                onClick={handleCopyJSON}
                className="btn w-full flex items-center justify-center gap-2"
              >
                <FiCopy />
                Copy to Clipboard
              </button>
              <button
                onClick={handleExportOpenAPI}
                className="btn btn-accent w-full flex items-center justify-center gap-2"
              >
                <FiDownload />
                Export as OpenAPI 3.0
              </button>
              <p className="text-terminal-dim text-xs text-center mt-4">
                {configuration.endpoints.length} endpoint(s) will be exported
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-terminal-dim text-xs mb-2">
                  Upload JSON file:
                </label>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:border file:border-primary file:text-primary file:bg-transparent file:cursor-pointer hover:file:bg-primary hover:file:text-dark"
                />
              </div>
              <div>
                <label className="block text-terminal-dim text-xs mb-2">
                  Or paste JSON:
                </label>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full h-32 px-3 py-2 rounded text-xs"
                  placeholder='{"name": "My API", "endpoints": [...]}'
                />
              </div>
              <button
                onClick={handleImport}
                disabled={!importText.trim()}
                className="btn btn-accent w-full flex items-center justify-center gap-2"
              >
                <FiUpload />
                Import Configuration
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
