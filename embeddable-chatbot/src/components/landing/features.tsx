import { Shield, Zap, Layers, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function FeaturesSection() {
  const features = [
    {
      title: 'Verifiable Line Citations',
      description:
        'Instead of trusting loose LLM generation, the engine runs sandboxed inspection tools to ensure answers cite exact file line ranges.',
      icon: Shield,
    },
    {
      title: 'Sub-110ms Cache Latency',
      description:
        'In-memory VFS cache sessions eliminate round-trip overhead, keeping support responses fast and responsive for visitors.',
      icon: Zap,
    },
    {
      title: 'Isolated Bot Groups',
      description:
        'Create separate bot instances for sales, technical docs, or internal operations. Each group manages its own keys and rules.',
      icon: Layers,
    },
    {
      title: 'Micro-Metered Usage',
      description:
        'Pay-as-you-go credit model denominated directly in USD micro-cents with pre-flight balance protection and auditable logs.',
      icon: DollarSign,
    },
  ];

  return (
    <section className="space-y-6 py-10 border-t border-border">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
          Built for accuracy
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Zero-hallucination verification designed for mission-critical documentation.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <Card
              key={i}
              className="border-0 shadow-none bg-muted/30 p-5 rounded-lg space-y-3"
            >
              <CardContent className="p-0 space-y-2">
                <Icon className="w-4 h-4 text-foreground" />
                <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

