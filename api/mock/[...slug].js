export default async function handler(req, res) {
  // Enable CORS for mock endpoints
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Extract path from slug
  const { slug } = req.query;

  if (!slug || slug.length === 0) {
    return res.status(400).json({
      error: 'Missing path',
      usage: 'Pass configuration via ?config=base64EncodedConfig query parameter'
    });
  }

  const requestPath = '/' + slug.join('/');
  const method = req.method;

  // Load configuration from query param
  const { config: encodedConfig } = req.query;

  if (!encodedConfig) {
    return res.status(400).json({
      error: 'No configuration provided',
      usage: 'Pass configuration via ?config=base64EncodedConfig query parameter',
      hint: 'Use the QuickMock UI to generate shareable mock URLs'
    });
  }

  let configuration;
  try {
    configuration = JSON.parse(Buffer.from(encodedConfig, 'base64').toString());
  } catch (e) {
    return res.status(400).json({
      error: 'Invalid configuration format',
      message: 'Could not decode base64 configuration'
    });
  }

  if (!configuration.endpoints || !Array.isArray(configuration.endpoints)) {
    return res.status(400).json({
      error: 'Invalid configuration',
      message: 'Configuration must have an endpoints array'
    });
  }

  // Find matching endpoint
  const endpoint = findMatchingEndpoint(configuration.endpoints, method, requestPath);

  if (!endpoint) {
    return res.status(404).json({
      error: 'No matching endpoint found',
      method,
      path: requestPath,
      availableEndpoints: configuration.endpoints.map(e => ({
        method: e.method,
        path: e.path
      }))
    });
  }

  // Apply response delay
  if (endpoint.response.delay > 0) {
    await new Promise(resolve => setTimeout(resolve, endpoint.response.delay));
  }

  // Set custom headers
  Object.entries(endpoint.response.headers || {}).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  // Return configured response
  return res.status(endpoint.response.statusCode).json(endpoint.response.body);
}

function findMatchingEndpoint(endpoints, method, requestPath) {
  return endpoints.find(endpoint => {
    if (endpoint.method !== method) return false;
    return matchPath(endpoint.path, requestPath);
  });
}

function matchPath(pattern, actual) {
  // Convert /users/:id to regex /users/([^/]+)
  const regexPattern = pattern
    .replace(/:[^/]+/g, '([^/]+)')
    .replace(/\//g, '\\/');
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(actual);
}
