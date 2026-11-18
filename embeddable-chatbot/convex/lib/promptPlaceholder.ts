/**
 * Marks where retrieved excerpts go in a compiled chat prompt. The app server compiles the
 * prompt with this token and Convex (embeddings.answerQuery) replaces it after retrieval.
 * Kept import-free so both sides can import it.
 */
export const CONTEXT_PLACEHOLDER = '{{RETRIEVED_CONTEXT}}';
