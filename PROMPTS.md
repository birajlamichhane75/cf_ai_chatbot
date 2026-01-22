# AI Prompts Log

This document tracks the prompts used to assist in generating the code for this project, ensuring transparency in the development process.

## 1. Cloudflare Worker & Durable Object Structure
**Prompt:**
> "Write a Cloudflare Worker script in TypeScript that uses a Durable Object to store chat history. It should accept a POST request with a message and a session ID. Inside the Durable Object, call the Cloudflare Workers AI binding using the model '@cf/meta/llama-3.3-70b-instruct-fp8'. The AI should act as a debater taking the opposite side of the user's input. Return the response as JSON."

**Reasoning:**
I needed the boilerplate for connecting a standard `fetch` handler to a `DurableObject` class, as the syntax for `env.AI.run` and `state.storage` is specific to Cloudflare.

## 2. React UI Generation
**Prompt:**
> "Create a simple React functional component using Tailwind CSS for a chat interface. It should have a message list area that scrolls to the bottom, an input field fixed at the bottom, and a clean 'Cloudflare-style' aesthetic (orange/white/slate). It needs to handle a loading state while waiting for an API response."

**Reasoning:**
To speed up the creation of the CSS and layout. I wanted to focus on the logic connecting to the backend rather than writing CSS classes from scratch.

## 3. Debugging CORS
**Prompt:**
> "My Cloudflare Worker is returning a CORS error when I try to fetch from my localhost React app. How do I add CORS headers to a Cloudflare Worker response correctly?"

**Reasoning:**
I encountered a "Cross-Origin Request Blocked" error during local testing. The AI suggested adding the `Access-Control-Allow-Origin` headers to the Worker's `fetch` handler.