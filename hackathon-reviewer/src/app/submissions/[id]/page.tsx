import { PipelineView } from '@/components/open-innovation/pipeline-view';

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PipelineView id={id} />;
}
