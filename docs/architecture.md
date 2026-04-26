# Architecture

## Request Flow

1. User signs in with Appwrite from the browser.
2. The web app requests an Appwrite JWT and sends it to Next.js API routes.
3. `app/api/chat/route.ts` authenticates the caller, persists chat metadata, and opens an SSE stream.
4. The route either proxies to `FastAPI` or falls back to the local provider adapters.
5. The provider response is streamed back token-by-token to the React workspace.
6. Completed responses and usage estimates are persisted to Appwrite.

## Web Tier

### Responsibilities

- App Router pages and workspace shell
- Appwrite browser auth
- Sidebar chat/prompt loading
- Streaming UI state and markdown-style rendering
- Secure API boundary for persistence and document sync

### Key modules

- `app/api/chat/route.ts`
- `components/chat/workspace-shell.tsx`
- `hooks/use-chat-session.ts`
- `lib/appwrite/*`
- `lib/ai/*`

## FastAPI Tier

### Responsibilities

- AI routing heuristics
- Provider-specific streaming adapters
- Retrieval context assembly
- Document ingestion and vector indexing

### Key modules

- `fastapi_app/services/ai_router.py`
- `fastapi_app/services/rag_service.py`
- `fastapi_app/services/providers/*`
- `fastapi_app/rag/vector_store.py`

## Routing Strategy

- Manual provider selection always wins when the provider is configured
- Auto mode prefers:
  - `Claude` for coding and long-context edits
  - `Gemini` for research-heavy synthesis
  - `OpenAI` for balanced general chat
- If the preferred provider is unavailable, the router falls back to the first configured provider

## Retrieval Strategy

- Documents are uploaded to Appwrite storage from the client
- The web tier notifies FastAPI with the attachment metadata
- FastAPI downloads the file, extracts text, chunks it, embeds it, and writes vectors into the configured store
- During chat, the latest user message is embedded and matched against indexed chunks to produce retrieval context

## Deployment Notes

- Put Vercel in front of the Next.js app
- Put Railway or Render in front of the FastAPI service
- Treat FastAPI as an internal service when possible
- Persist FAISS files on durable disk or migrate the vector-store adapter to Pinecone for horizontal scaling

