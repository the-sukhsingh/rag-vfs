import { defineApp } from 'convex/server';
import { v } from 'convex/values';

export default defineApp({
  env: {
    // Shared secret the app server sends with every data call (see convex/lib/serverAuth.ts).
    APP_SERVER_SECRET: v.optional(v.string()),
    // Optional: real Gemini embeddings. Without it, a deterministic local embedding is used.
    GEMINI_API_KEY: v.optional(v.string()),
    // Optional: needed only when CHAT_MODEL in convex/lib/chatModel.ts is a "groq:" model.
    GROQ_API_KEY: v.optional(v.string()),
  },
});
