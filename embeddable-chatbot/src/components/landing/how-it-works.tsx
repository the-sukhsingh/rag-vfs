import { FileText, Sliders, Code2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function HowItWorksSection() {
  const steps = [
    {
      step: '01',
      title: 'Upload documents',
      description:
        'Upload markdown files or policies. They are indexed for semantic routing and mounted as virtual files in memory.',
      icon: FileText,
    },
    {
      step: '02',
      title: 'Configure rules & API keys',
      description:
        'Set custom system prompts, persona tone, line citation thresholds, and restrict embedding to your verified domains.',
      icon: Sliders,
    },
    {
      step: '03',
      title: 'Embed in your site',
      description:
        'Paste a single script tag into any HTML, Next.js, or TanStack application. Visitors receive answers verified against real source lines.',
      icon: Code2,
    },
  ];

  return (
    <section className="space-y-6 py-10 border-t border-border">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          How it works
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          A three-step pipeline for verifiable conversational answers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <Card
              key={s.step}
              className="border-0 shadow-none bg-muted/30 p-5 rounded-lg flex flex-col justify-between space-y-4"
            >
              <CardContent className="p-0 space-y-3">
                <div className="flex items-center justify-between text-muted-foreground">
                  <Icon className="w-4 h-4 text-foreground" />
                  <span className="font-mono text-xs">{s.step}</span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-foreground">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

