# AnantaMind

AnantaMind is a production-oriented multi-model AI SaaS starter built with `Next.js`, `Appwrite`, and `FastAPI`. The repository ships with a chat workspace, model routing, streaming responses, Appwrite-backed persistence, and a modular RAG service boundary designed for FAISS-first local retrieval.

## Stack

- `Next.js` App Router frontend and API edge
- `Appwrite` for auth, document storage, chat persistence, and usage logs
- `FastAPI` microservice for AI routing and retrieval workloads
- `OpenAI`, `Anthropic`, and `Google Gemini` provider adapters
- `FAISS`-ready retrieval layer with an in-memory development fallback

## Workspace Layout

```text
.
├── app
├── components
├── docs
├── fastapi_app
├── hooks
├── lib
├── services
└── utils
```

## Quick Start

1. Copy `.env.example` to `.env.local` for the Next.js app and `.env` for the FastAPI service.
2. Install frontend dependencies with `npm install`.
3. Install Python dependencies with `python3 -m pip install -r requirements.txt`.
4. Start the web app with `npm run dev`.
5. Start the API service with `uvicorn fastapi_app.main:app --reload --port 8000`.

## Core Capabilities

- Appwrite email/password auth and session-aware UI
- Streaming multi-model chat over Server-Sent Events
- Auto-routing for `general`, `code`, and `research` chat modes
- Appwrite-backed chat history, prompts, and usage tracking
- RAG ingestion endpoint designed for Appwrite storage file flows

## Documentation

- [Setup Guide](./docs/setup.md)
- [Architecture](./docs/architecture.md)

