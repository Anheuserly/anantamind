# Setup Guide

## 1. Clone and install

```bash
npm install
python3 -m pip install -r requirements.txt
```

## 2. Configure environment variables

Create `.env.local` for the Next.js app and `.env` for the FastAPI service using the values from `.env.example`.

### Required Appwrite values

- `NEXT_PUBLIC_APPWRITE_ENDPOINT`
- `NEXT_PUBLIC_APPWRITE_PROJECT_ID`
- `NEXT_PUBLIC_APPWRITE_DATABASE_ID`
- `NEXT_PUBLIC_APPWRITE_STORAGE_BUCKET_ID`
- `APPWRITE_API_KEY`
- `APPWRITE_DATABASE_ID`

### Required AI provider values

- At least one of `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GOOGLE_API_KEY`
- `OPENAI_API_KEY` is also required for the current RAG embedding flow

## 3. Appwrite collections

Create these collections inside the configured Appwrite database:

### `users`

- `email` `string`
- `name` `string`
- `plan` `string`

### `chats`

- `userId` `string`
- `title` `string`
- `mode` `string`
- `model` `string`

### `messages`

- `chatId` `string`
- `userId` `string`
- `role` `string`
- `content` `string`
- `createdAt` `datetime`

### `prompts`

- `userId` `string`
- `title` `string`
- `content` `string`
- `tags` `string[]`

### `usage_logs`

- `userId` `string`
- `chatId` `string`
- `provider` `string`
- `modelId` `string`
- `inputTokens` `integer`
- `outputTokens` `integer`
- `totalCostUsd` `double`

## 4. Run locally

```bash
npm run dev
uvicorn fastapi_app.main:app --reload --port 8000
```

## 5. Validate health

- Next.js app: `http://localhost:3000`
- Next.js API health: `http://localhost:3000/api/health`
- FastAPI health: `http://localhost:8000/health`

## 6. Deploy

### Frontend

- Deploy the root project to Vercel
- Add all `NEXT_PUBLIC_*`, Appwrite server, and model provider variables in the Vercel dashboard
- Keep `PYTHON_SERVICE_URL` pointed at the FastAPI deployment

### FastAPI service

- Deploy `fastapi_app` on Railway, Render, or another Python host
- Use `uvicorn fastapi_app.main:app --host 0.0.0.0 --port $PORT`
- Persist the FAISS directory if you want retrieval indexes to survive restarts

