import Navbar from './Navbar'
import Sidebar from './Sidebar'
import EndpointEditor from '../endpoints/EndpointEditor'
import WelcomeScreen from '../endpoints/WelcomeScreen'
import { useEndpoints } from '../../context/EndpointsContext'

export default function Layout() {
  const { selectedEndpoint } = useEndpoints()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          {selectedEndpoint ? (
            <EndpointEditor />
          ) : (
            <WelcomeScreen />
          )}
        </main>
      </div>
    </div>
  )
}
