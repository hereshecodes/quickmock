import { useState, useEffect } from 'react'
import { FiPlay, FiCpu } from 'react-icons/fi'
import { useEndpoints } from '../../context/EndpointsContext'
import { useToast } from '../../context/ToastContext'
import JsonEditor from '../builder/JsonEditor'
import HeadersEditor from '../builder/HeadersEditor'
import AIGeneratorModal from '../ai/AIGeneratorModal'

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
const STATUS_CODES = [200, 201, 204, 400, 401, 403, 404, 500, 502, 503]

export default function EndpointEditor() {
  const { selectedEndpoint, updateEndpoint, configuration } = useEndpoints()
  const { addToast } = useToast()
  const [showAIModal, setShowAIModal] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [testing, setTesting] = useState(false)

  const [form, setForm] = useState({
    name: '',
    method: 'GET',
    path: '',
    description: '',
    statusCode: 200,
    headers: {},
    bodyRaw: '{}',
    delay: 0,
  })

  useEffect(() => {
    if (selectedEndpoint) {
      setForm({
        name: selectedEndpoint.name || '',
        method: selectedEndpoint.method || 'GET',
        path: selectedEndpoint.path || '',
        description: selectedEndpoint.description || '',
        statusCode: selectedEndpoint.response?.statusCode || 200,
        headers: selectedEndpoint.response?.headers || {},
        bodyRaw: selectedEndpoint.response?.bodyRaw || '{}',
        delay: selectedEndpoint.response?.delay || 0,
      })
      setTestResult(null)
    }
  }, [selectedEndpoint?.id])

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    let parsedBody = {}
    try {
      parsedBody = JSON.parse(form.bodyRaw)
    } catch (e) {
      addToast('Invalid JSON in response body', 'error')
      return
    }

    updateEndpoint(selectedEndpoint.id, {
      name: form.name,
      method: form.method,
      path: form.path,
      description: form.description,
      response: {
        statusCode: form.statusCode,
        headers: form.headers,
        body: parsedBody,
        bodyRaw: form.bodyRaw,
        delay: form.delay,
      },
    })
    addToast('Endpoint saved!', 'success')
  }

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)

    // Simulate the mock response locally
    await new Promise(resolve => setTimeout(resolve, form.delay))

    try {
      const body = JSON.parse(form.bodyRaw)
      setTestResult({
        status: form.statusCode,
        headers: form.headers,
        body: body,
        delay: form.delay,
      })
    } catch (e) {
      setTestResult({
        error: 'Invalid JSON',
        message: e.message,
      })
    }

    setTesting(false)
  }

  const handleAIGenerated = (data) => {
    const formatted = JSON.stringify(data, null, 2)
    handleChange('bodyRaw', formatted)
    setShowAIModal(false)
    addToast('AI-generated data applied!', 'success')
  }

  if (!selectedEndpoint) return null

  const mockUrl = `${window.location.origin}/api/mock/demo${form.path}`

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl text-glow">Edit Endpoint</h2>
        <div className="flex gap-2">
          <button onClick={handleTest} disabled={testing} className="btn flex items-center gap-2">
            <FiPlay />
            {testing ? 'Testing...' : 'Test'}
          </button>
          <button onClick={handleSave} className="btn btn-accent">
            Save
          </button>
        </div>
      </div>

      {/* Basic Info */}
      <div className="card mb-4">
        <h3 className="text-accent text-sm mb-3">Basic Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-terminal-dim text-xs mb-1">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-3 py-2 rounded"
              placeholder="Endpoint name"
            />
          </div>
          <div>
            <label className="block text-terminal-dim text-xs mb-1">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-3 py-2 rounded"
              placeholder="Optional description"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className="block text-terminal-dim text-xs mb-1">Method</label>
            <select
              value={form.method}
              onChange={(e) => handleChange('method', e.target.value)}
              className="w-full px-3 py-2 rounded"
            >
              {HTTP_METHODS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-terminal-dim text-xs mb-1">Path</label>
            <input
              type="text"
              value={form.path}
              onChange={(e) => handleChange('path', e.target.value)}
              className="w-full px-3 py-2 rounded"
              placeholder="/users/:id"
            />
          </div>
        </div>
      </div>

      {/* Response Config */}
      <div className="card mb-4">
        <h3 className="text-accent text-sm mb-3">Response</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-terminal-dim text-xs mb-1">Status Code</label>
            <select
              value={form.statusCode}
              onChange={(e) => handleChange('statusCode', parseInt(e.target.value))}
              className="w-full px-3 py-2 rounded"
            >
              {STATUS_CODES.map(code => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-terminal-dim text-xs mb-1">Delay (ms)</label>
            <input
              type="number"
              value={form.delay}
              onChange={(e) => handleChange('delay', Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded"
              min="0"
              max="10000"
              step="100"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setShowAIModal(true)}
              className="btn btn-accent flex items-center gap-2 w-full justify-center"
            >
              <FiCpu />
              Generate with AI
            </button>
          </div>
        </div>

        <HeadersEditor
          headers={form.headers}
          onChange={(headers) => handleChange('headers', headers)}
        />
      </div>

      {/* Response Body */}
      <div className="card mb-4">
        <h3 className="text-accent text-sm mb-3">Response Body</h3>
        <JsonEditor
          value={form.bodyRaw}
          onChange={(value) => handleChange('bodyRaw', value)}
        />
      </div>

      {/* Mock URL */}
      <div className="card mb-4">
        <h3 className="text-accent text-sm mb-2">Mock URL</h3>
        <code className="text-xs text-terminal-dim break-all">
          {form.method} {mockUrl}
        </code>
      </div>

      {/* Test Result */}
      {testResult && (
        <div className="card">
          <h3 className="text-accent text-sm mb-3">Test Result</h3>
          {testResult.error ? (
            <div className="text-red-400">{testResult.error}: {testResult.message}</div>
          ) : (
            <div>
              <div className="text-xs text-terminal-dim mb-2">
                Status: <span className="text-primary">{testResult.status}</span>
                {testResult.delay > 0 && <span className="ml-4">Delay: {testResult.delay}ms</span>}
              </div>
              <pre className="text-xs bg-dark p-3 rounded overflow-auto max-h-48 text-primary">
                {JSON.stringify(testResult.body, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {showAIModal && (
        <AIGeneratorModal
          onClose={() => setShowAIModal(false)}
          onGenerate={handleAIGenerated}
        />
      )}
    </div>
  )
}
