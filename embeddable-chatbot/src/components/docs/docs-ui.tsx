import { useEffect, useState, type ReactNode } from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { CodeBlock } from './code-block';

// Small building blocks shared by every docs page. Kept deliberately plain: one type scale,
// hairlines instead of boxes, and terracotta only where it carries meaning (step numbers).

/** Origin of the app, so snippets point at the host the reader is actually on. */
export function useHost(): string {
  const [host, setHost] = useState('https://YOUR_HOST');
  useEffect(() => setHost(window.location.origin), []);
  return host;
}

export function PageHeader({ title, lead }: { title: string; lead: ReactNode }) {
  return (
    <header className="space-y-3 pb-2">
      <h1 className="text-balance font-serif text-[34px] font-normal leading-[1.1] tracking-[-0.02em] text-neutral-900 sm:text-[40px]">
        {title}
      </h1>
      <p className="max-w-xl text-[16px] leading-relaxed text-neutral-600 text-pretty">{lead}</p>
    </header>
  );
}

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 pt-12 font-serif text-[24px] font-normal leading-tight tracking-[-0.01em] text-neutral-900"
    >
      {children}
    </h2>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[15px] leading-7 text-neutral-700 text-pretty">{children}</p>;
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.86em] text-neutral-800">{children}</code>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-neutral-700 marker:text-neutral-300">{children}</ul>;
}

export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="mt-5 rounded-2xl bg-[#f4f2ee] px-5 py-4 text-[14px] leading-6 text-neutral-700">
      {title && <p className="mb-0.5 font-medium text-neutral-900">{title}</p>}
      {children}
    </div>
  );
}

/** Numbered steps joined by a hairline. */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="mt-6">{children}</ol>;
}

export function Step({ n, title, children }: { n: number; title: string; children?: ReactNode }) {
  return (
    <li className="group relative pb-9 pl-11 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute bottom-1 left-[11px] top-8 w-px bg-neutral-200 group-last:hidden"
      />
      <span className="absolute left-0 top-0 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#d95829] text-[11px] font-medium text-white">
        {n}
      </span>
      <h3 className="text-[15px] font-medium leading-6 text-neutral-900">{title}</h3>
      {children && <div className="[&>*:first-child]:mt-1.5">{children}</div>}
    </li>
  );
}

/** Hairline table. Pass cells as nodes so inline code works. */
export function DocTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-neutral-200 text-[12px] text-neutral-500">
            {head.map((h) => (
              <th key={h} className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-neutral-100 align-top">
              {row.map((cell, j) => (
                <td key={j} className={`py-2.5 pr-4 leading-6 ${j === 0 ? 'text-neutral-900' : 'text-neutral-600'}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TRIGGER =
  'inline-flex h-8 items-center rounded-full px-4 text-[13px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm';

/** Segmented control used for both the Quickstart switch and the code language tabs. */
export function Segmented({
  value,
  onValueChange,
  items,
  label,
}: {
  value: string;
  onValueChange: (v: string) => void;
  items: Array<{ value: string; label: string }>;
  label: string;
}) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
      <TabsPrimitive.List aria-label={label} className="inline-flex gap-0.5 rounded-full bg-neutral-100 p-1">
        {items.map((it) => (
          <TabsPrimitive.Trigger key={it.value} value={it.value} className={TRIGGER}>
            {it.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}

/** One snippet per language, switched in place. */
export function CodeTabs({
  label,
  tabs,
}: {
  label: string;
  tabs: Array<{ id: string; label: string; language: string; code: string }>;
}) {
  const [active, setActive] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div className="mt-3 space-y-2">
      <Segmented
        label={label}
        value={active}
        onValueChange={setActive}
        items={tabs.map((t) => ({ value: t.id, label: t.label }))}
      />
      <CodeBlock code={current.code} language={current.language} />
    </div>
  );
}
