import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

const crons = cronJobs();

// Keeps the query embedding cache bounded: entries older than a week go.
crons.interval('prune query embeddings', { hours: 24 }, internal.embeddings.pruneQueryEmbeddings, {});

export default crons;
