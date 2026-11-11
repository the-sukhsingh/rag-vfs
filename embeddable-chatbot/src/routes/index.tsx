import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: IndexPage,
});

function IndexPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Embeddable Chatbot</h1>
      <p className="text-muted-foreground mt-2">Ready to build from scratch.</p>
    </main>
  );
}
