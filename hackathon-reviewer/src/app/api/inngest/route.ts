import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import { openInnovationPipeline } from '@/inngest/open-innovation';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [openInnovationPipeline],
});
