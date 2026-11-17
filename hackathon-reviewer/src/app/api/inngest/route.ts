import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import { openInnovationPipeline } from '@/inngest/open-innovation';
import { openInnovationBattle } from '@/inngest/battle';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [openInnovationPipeline, openInnovationBattle],
});
