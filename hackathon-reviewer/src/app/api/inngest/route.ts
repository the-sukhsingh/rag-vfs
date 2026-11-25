import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import { openInnovationPipeline } from '@/inngest/open-innovation';
import { openInnovationComparison } from '@/inngest/comparison';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [openInnovationPipeline, openInnovationComparison],
});
