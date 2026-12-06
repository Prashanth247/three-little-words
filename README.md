# Three Little Words

Turn exactly three words into an original story for a child.

A full-stack starter built with React, Vite and Express. It runs in **demo mode without an API key**, and can use OpenAI for dynamic story generation when configured.

## Features

- Exactly three story ingredients, validated in the browser and on the server
- Five age presets: 4, 6, 8, 10 and 12
- Adventure, bedtime, funny and magical moods
- Short, medium and long story options
- Story title, narrative and gentle takeaway
- Copy story and generate another actions
- Responsive layout
- Server-side API key handling; secrets are never sent to the browser
- Built-in demo mode for local development without credentials

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm

## Run locally

```bash
git clone https://github.com/Prashanth247/three-little-words.git
cd three-little-words
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. The app runs in demo mode until an API key is configured.

## Enable AI story generation

Add an API key to the server-side `.env` file:

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
PORT=3001
```

Restart the server. The key is read only by Express. Never add it to a `VITE_*` variable or commit it to Git.

## Production build

```bash
npm run build
NODE_ENV=production npm start
```

Express serves the built frontend and API from the same origin.

## API

### `GET /api/health`

Returns service status and whether the server is in `demo` or `ai` mode.

### `POST /api/story`

Example request:

```json
{
  "words": ["dragon", "rainbow", "bicycle"],
  "age": 6,
  "style": "Adventure",
  "length": "Medium"
}
```

Success response:

```json
{
  "title": "The Little Mystery",
  "story": "Once upon a time...",
  "lesson": "Kindness makes every adventure brighter.",
  "mode": "demo"
}
```

The endpoint rejects requests that do not contain exactly three non-empty words (up to 30 characters each). It also constrains age, style and length to supported values.

## Project structure

```text
.
├── index.html
├── package.json
├── vite.config.js
├── server/
│   └── index.js
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Child-safety and privacy

The generation prompt requests warm, age-appropriate, non-graphic content and avoids unsafe instructions. This is a baseline prompt, not a complete child-safety system. Before making the product publicly available to children, add formal content moderation, abuse controls, rate limiting, privacy disclosures, data-retention rules and appropriate parental consent flows for the jurisdictions where it will operate.

The starter does not ask children for names, location or other identifying information. Avoid collecting personal information from children unless the product has the necessary legal, privacy and parental-consent safeguards.

## Roadmap

- Read-aloud narration
- Save and revisit favourite stories
- Parent/guardian controls
- Multiple languages
- Story illustrations
- Moderation and automated safety evaluation
- Usage limits and observability

## License

MIT
