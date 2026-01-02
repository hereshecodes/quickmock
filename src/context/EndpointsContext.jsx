import { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from 'react'
import { nanoid } from 'nanoid'

const EndpointsContext = createContext(null)

const initialState = {
  configuration: {
    id: null,
    name: 'My Mock API',
    baseUrl: '/api/mock',
    endpoints: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  selectedEndpointId: null,
  isDirty: false,
}

function endpointsReducer(state, action) {
  switch (action.type) {
    case 'SET_CONFIGURATION':
      return { ...state, configuration: action.payload, isDirty: false }

    case 'ADD_ENDPOINT':
      return {
        ...state,
        configuration: {
          ...state.configuration,
          endpoints: [...state.configuration.endpoints, action.payload],
          updatedAt: Date.now(),
        },
        selectedEndpointId: action.payload.id,
        isDirty: true,
      }

    case 'UPDATE_ENDPOINT':
      return {
        ...state,
        configuration: {
          ...state.configuration,
          endpoints: state.configuration.endpoints.map(ep =>
            ep.id === action.payload.id ? { ...ep, ...action.payload, updatedAt: Date.now() } : ep
          ),
          updatedAt: Date.now(),
        },
        isDirty: true,
      }

    case 'DELETE_ENDPOINT':
      return {
        ...state,
        configuration: {
          ...state.configuration,
          endpoints: state.configuration.endpoints.filter(ep => ep.id !== action.payload),
          updatedAt: Date.now(),
        },
        selectedEndpointId: state.selectedEndpointId === action.payload ? null : state.selectedEndpointId,
        isDirty: true,
      }

    case 'SELECT_ENDPOINT':
      return { ...state, selectedEndpointId: action.payload }

    case 'MARK_SAVED':
      return { ...state, isDirty: false }

    case 'UPDATE_CONFIG_NAME':
      return {
        ...state,
        configuration: {
          ...state.configuration,
          name: action.payload,
          updatedAt: Date.now(),
        },
        isDirty: true,
      }

    default:
      return state
  }
}

export function EndpointsProvider({ children }) {
  const [state, dispatch] = useReducer(endpointsReducer, initialState)

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('quickmock-config')
    if (saved) {
      try {
        const config = JSON.parse(saved)
        dispatch({ type: 'SET_CONFIGURATION', payload: config })
      } catch (e) {
        console.error('Failed to load saved configuration:', e)
      }
    }
  }, [])

  // Auto-save to localStorage on changes
  useEffect(() => {
    if (state.isDirty) {
      localStorage.setItem('quickmock-config', JSON.stringify(state.configuration))
      dispatch({ type: 'MARK_SAVED' })
    }
  }, [state.configuration, state.isDirty])

  const value = useMemo(() => ({ state, dispatch }), [state])

  return (
    <EndpointsContext.Provider value={value}>
      {children}
    </EndpointsContext.Provider>
  )
}

export function useEndpoints() {
  const context = useContext(EndpointsContext)

  if (!context) {
    throw new Error('useEndpoints must be used within EndpointsProvider')
  }

  const { state, dispatch } = context

  const addEndpoint = useCallback((endpoint = {}) => {
    const newEndpoint = {
      id: nanoid(),
      name: endpoint.name || 'New Endpoint',
      method: endpoint.method || 'GET',
      path: endpoint.path || '/example',
      description: endpoint.description || '',
      response: {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: {},
        bodyRaw: '{}',
        delay: 0,
        ...endpoint.response,
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    dispatch({ type: 'ADD_ENDPOINT', payload: newEndpoint })
    return newEndpoint.id
  }, [dispatch])

  const updateEndpoint = useCallback((id, updates) => {
    dispatch({ type: 'UPDATE_ENDPOINT', payload: { id, ...updates } })
  }, [dispatch])

  const deleteEndpoint = useCallback((id) => {
    dispatch({ type: 'DELETE_ENDPOINT', payload: id })
  }, [dispatch])

  const selectEndpoint = useCallback((id) => {
    dispatch({ type: 'SELECT_ENDPOINT', payload: id })
  }, [dispatch])

  const updateConfigName = useCallback((name) => {
    dispatch({ type: 'UPDATE_CONFIG_NAME', payload: name })
  }, [dispatch])

  const selectedEndpoint = useMemo(() => {
    return state.configuration.endpoints.find(ep => ep.id === state.selectedEndpointId) || null
  }, [state.configuration.endpoints, state.selectedEndpointId])

  const importConfiguration = useCallback((config) => {
    const imported = {
      ...config,
      id: nanoid(),
      endpoints: config.endpoints.map(ep => ({
        ...ep,
        id: nanoid(),
      })),
      updatedAt: Date.now(),
    }
    dispatch({ type: 'SET_CONFIGURATION', payload: imported })
  }, [dispatch])

  return {
    configuration: state.configuration,
    endpoints: state.configuration.endpoints,
    selectedEndpoint,
    selectedEndpointId: state.selectedEndpointId,
    isDirty: state.isDirty,
    addEndpoint,
    updateEndpoint,
    deleteEndpoint,
    selectEndpoint,
    updateConfigName,
    importConfiguration,
  }
}
