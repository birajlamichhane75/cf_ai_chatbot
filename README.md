# Debate Mate - AI Internship Project

**Debate Mate** is a simple AI-powered web application where you can debate any topic with an AI. It forces you to refine your arguments by automatically taking the opposing stance.

This project was built for the Cloudflare AI Internship assignment.

## Tech Stack

*   **Frontend:** React, Tailwind CSS, Vite (Deployed via Cloudflare Pages)
*   **Backend:** Cloudflare Workers
*   **AI Model:** Llama 3.3 (`@cf/meta/llama-3.3-70b-instruct-fp8`) running on Cloudflare Workers AI
*   **State Management:** Cloudflare Durable Objects (stores chat history per session)

## Project Structure

```
/
├── src/                # Frontend React Code
├── backend/            # Backend Worker Code
│   ├── src/index.ts    # Worker + Durable Object Logic
│   └── wrangler.toml   # Cloudflare Config
└── PROMPTS.md          # Log of AI prompts used
```

## Setup & Running Locally

### Prerequisites

1.  Node.js (v18+)
2.  Cloudflare Account
3.  Wrangler CLI (`npm install -g wrangler`)

### 1. Backend Setup (Worker)

Navigate to the backend folder and install dependencies:

```bash
cd backend
npm install
```

Start the local development server:

```bash
npx wrangler dev
```

The backend will start at `http://localhost:8787`.

### 2. Frontend Setup

Open a new terminal, go to the project root, and install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open your browser to the URL provided (usually `http://localhost:5173`).

## Deployment

### Deploy Backend

```bash
cd backend
npx wrangler deploy
```

### Deploy Frontend

Build the React app and deploy to Cloudflare Pages:

```bash
npm run build
npx wrangler pages deploy dist --project-name debate-mate
```

## How It Works

1.  **Unique Sessions:** When you open the app, a `sessionId` is generated.
2.  **Routing:** The Worker receives your message and routes it to a specific **Durable Object** based on that ID.
3.  **Memory:** The Durable Object retrieves the conversation history from its internal storage.
4.  **Inference:** It constructs a prompt and sends it to **Workers AI** (Llama 3.3).
5.  **Response:** The AI's response is saved to history and sent back to the frontend.

## Mentor Notes (Architecture Choice)

I chose **Durable Objects** over KV for memory because Durable Objects provide strong consistency and are faster for frequent read/write operations like a real-time chat. KV is eventually consistent and better for data that doesn't change often.