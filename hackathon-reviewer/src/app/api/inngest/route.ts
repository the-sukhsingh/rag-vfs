import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import {
  evaluateRepositoryFunction,
  batchEvaluateRepositoriesFunction,
  dispatchWebhookFunction,
} from '@/inngest/functions';
import { openInnovationPipeline } from '@/inngest/open-innovation';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    evaluateRepositoryFunction,
    batchEvaluateRepositoriesFunction,
    dispatchWebhookFunction,
    openInnovationPipeline,
  ],
});
