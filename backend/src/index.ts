/**
 * Welcome to Cloudflare Workers!
 * 
 * This is the backend logic for the Debate Mate application.
 * It uses a Worker to route requests and a Durable Object to maintain conversation state.
 */

import { DurableObject } from "cloudflare:workers";

// Define missing types to fix compilation errors
type DurableObjectNamespace = any;
type DurableObjectState = any;
type ExecutionContext = any;

export interface Env {
  // Binding to Durable Object Namespace
  DEBATE_ROOM: DurableObjectNamespace;
  // Binding to Workers AI
  AI: any;
}

/**
 * The Durable Object Class
 * This keeps the "memory" of the conversation alive.
 */
export class DebateRoom extends DurableObject {
  state: DurableObjectState;
  env: Env;
  history: { role: string; content: string }[];

  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.state = state;
    this.env = env;
    this.history = [];
    
    // Ensure history is loaded when the Durable Object starts
    this.state.blockConcurrencyWhile(async () => {
        const stored = await this.state.storage.get('history');
        if (stored) {
            this.history = JSON.parse(stored);
        }
    });
  }

  // Load history from storage when the DO starts
  async blockConcurrencyWhile<T>(callback: () => Promise<T>): Promise<T> {
    const stored = await this.state.storage.get('history');
    if (stored) {
      this.history = JSON.parse(stored);
    }
    return callback();
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST") {
      const { message } = await request.json() as { message: string };

      // 1. Add User message to history
      this.history.push({ role: "user", content: message });

      // 2. Prepare context for Llama
      // We truncate older messages to save context window if necessary, 
      // but for this simple app, we send the whole history.
      const systemPrompt = {
        role: "system",
        content: `You are a professional debater. Your goal is to politely but firmly disagree with the user. 
        If they state an opinion, take the opposite stance. Provide logical arguments. 
        Keep responses concise (under 100 words). Be challenging but fun.`
      };

      const messagesToSend = [systemPrompt, ...this.history];

      // 3. Call Workers AI (Llama 3.3)
      // Note: @cf/meta/llama-3.3-70b-instruct-fp8 is the model ID
      let responseText = "";
      try {
        const aiResponse = await this.env.AI.run(
          "@cf/meta/llama-3.3-70b-instruct-fp8",
          { messages: messagesToSend }
        );
        responseText = aiResponse.response;
      } catch (err) {
        return new Response(JSON.stringify({ error: "AI generation failed" }), { status: 500 });
      }

      // 4. Update history with AI response
      this.history.push({ role: "assistant", content: responseText });

      // 5. Save state to Durable Object storage
      await this.state.storage.put('history', JSON.stringify(this.history));

      return new Response(JSON.stringify({ response: responseText }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response("Method not allowed", { status: 405 });
  }
}

/**
 * Main Worker Handler
 * Routes requests to the correct Durable Object based on Session ID
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // CORS headers for local development
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.clone().json() as { sessionId?: string };
        
        // Use the sessionId to get a unique ID for the Durable Object
        const sessionId = body.sessionId || "default-session";
        const id = env.DEBATE_ROOM.idFromName(sessionId);
        const stub = env.DEBATE_ROOM.get(id);

        // Forward the request to the Durable Object
        const response = await stub.fetch(request);
        
        // Re-wrap response to add CORS
        const data = await response.text();
        return new Response(data, {
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });

      } catch (e) {
        return new Response(JSON.stringify({ error: "Invalid request" }), { 
          status: 400, 
          headers: corsHeaders 
        });
      }
    }

    return new Response("Not Found", { status: 404 });
  },
};