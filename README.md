# QuickMock

Visual API mock builder with AI-powered data generation. Build mock endpoints for frontend development without waiting for the backend.

## Features

- **Visual Endpoint Builder** - Define GET, POST, PUT, PATCH, DELETE endpoints with a simple UI
- **AI Mock Data Generation** - Describe what data you need, Claude generates realistic JSON
- **Response Configuration** - Set status codes, headers, and response delays
- **Export & Share** - Export to JSON, OpenAPI 3.0, or share via URL
- **Pip-Boy Terminal Theme** - Retro-futuristic UI inspired by Fallout

## Tech Stack

- React + Vite
- Tailwind CSS
- Vercel Serverless Functions
- Claude AI (Anthropic API)

## Getting Started

### Prerequisites

- Node.js 18+
- Anthropic API key (for AI features)

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
ANTHROPIC_API_KEY=your_api_key_here
```

## Deployment

Deploy to Vercel:

1. Push to GitHub
2. Import project in Vercel
3. Add `ANTHROPIC_API_KEY` environment variable
4. Deploy!

## License

MIT
