import { EndpointsProvider } from './context/EndpointsContext'
import { ToastProvider } from './context/ToastContext'
import Layout from './components/layout/Layout'
import './index.css'

function App() {
  return (
    <ToastProvider>
      <EndpointsProvider>
        <Layout />
      </EndpointsProvider>
    </ToastProvider>
  )
}

export default App
