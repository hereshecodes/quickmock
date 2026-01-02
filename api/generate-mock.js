export default async function handler(req, res) {
  // CORS handling
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: 'API key not configured',
      message: 'Please add ANTHROPIC_API_KEY to your Vercel environment variables'
    });
  }

  const { description, count = 5, format = 'array' } = req.body;

  if (!description) {
    return res.status(400).json({ error: 'Description is required' });
  }

  const systemPrompt = `You are a mock data generator for API development.
Generate realistic, varied mock data based on the user's description.
ALWAYS respond with valid JSON only - no markdown, no code blocks, no explanation, just the raw JSON.
Make the data realistic with varied values, not repetitive patterns.
Include realistic IDs (incrementing integers starting from 1), timestamps (ISO format), emails, names, etc. as appropriate.
For arrays, generate exactly the number of items requested.`;

  const userPrompt = format === 'array'
    ? `Generate an array of exactly ${count} ${description}. Respond with ONLY valid JSON array, no other text.`
    : `Generate a single ${description}. Respond with ONLY valid JSON object, no other text.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Anthropic API error:', data);
      return res.status(response.status).json({
        error: data.error?.message || 'API error'
      });
    }

    const generatedText = data.content[0].text.trim();

    try {
      const mockData = JSON.parse(generatedText);
      return res.status(200).json({
        success: true,
        data: mockData,
      });
    } catch (parseError) {
      // If Claude returned non-JSON, return raw for user to see
      return res.status(200).json({
        success: false,
        raw: generatedText,
        error: 'Generated response was not valid JSON'
      });
    }

  } catch (error) {
    console.error('Generate mock error:', error);
    return res.status(500).json({ error: error.message });
  }
}
