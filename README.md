# NexusAI — Local LLM Chat Interface

A full-stack AI chat application with a React + TypeScript frontend and a Node.js/Express backend, powered by locally running LLMs via [Ollama](https://ollama.ai).

> **Privacy-first** — your prompts never leave your machine.

---

## Tech Stack

| Layer     | Technology                            |
|-----------|---------------------------------------|
| Frontend  | React 19, TypeScript, Vite, Lucide    |
| Backend   | Node.js, Express, Mongoose            |
| AI Engine | Ollama (Llama 3.2, Mistral, CodeLlama)|
| Database  | MongoDB Atlas                         |

---

## Features

- 🤖 Multi-model support — switch between Llama, Mistral, CodeLlama on the fly
- 💬 Persistent conversation sidebar with auto-generated titles
- ✨ Markdown rendering — code blocks, inline code, bold text
- 📋 One-click copy for any message
- ⚡ Typing indicator with animated dots
- 🎨 Dark theme with a polished, modern UI
- 📱 Responsive — works on mobile
- 🔒 CORS-protected, no external API keys required

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18+
- [Ollama](https://ollama.ai) running locally
- MongoDB connection string

### 1. Backend

```bash
cd Backend
cp .envexmp .env       # fill in your values
npm install
node App.js
```

`.env` variables:

```
PORT=3000
LLAMA_URL=http://localhost:11434/api/generate
DB_URL=<your MongoDB connection string>
CLIENT_URL=http://localhost:5173
```

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Project Structure

```
├── Backend/
│   ├── App.js               # Express server + AI proxy endpoint
│   ├── config/db.js         # MongoDB connection
│   ├── controller/          # Route controllers
│   ├── models/              # Mongoose schemas
│   └── routes/              # Express routers
│
└── Frontend/
    └── src/
        ├── api/             # Axios client + typed API calls
        ├── components/      # UI components
        │   ├── ChatWindow
        │   ├── Sidebar
        │   ├── MessageBubble
        │   ├── InputBar
        │   ├── ModelSelector
        │   └── TypingIndicator
        ├── context/         # React Context for chat state
        └── types/           # TypeScript interfaces
```

---

## API

### `POST /api`
Send a prompt to the LLM.

**Request:**
```json
{ "prompt": "Hello!", "model": "llama3.2", "stream": false }
```

**Response:**
```json
{ "model": "llama3.2", "response": "Hi there!", "done": true }
```
