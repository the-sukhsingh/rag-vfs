import { ShieldCheck, Cpu, Search, Terminal, Award, FileCheck } from 'lucide-react';

export default function RubricsPage() {
  const rubrics = [
    {
      title: '1. Architecture & Structural Modularity',
      weight: '25 Points',
      tool: 'vfs_ls(path, recursive)',
      desc: 'Validates file tree structure, separation of source and configuration, dependency health in package.json, and modular component isolation.',
      checks: [
        'Root workspace structure sanity (/src, /tests, package.json)',
        'Absence of forbidden checked-in secrets or massive binary files',
        'Clean package dependency definitions',
      ],
    },
    {
      title: '2. Core Logic & Functional Completeness',
      weight: '30 Points',
      tool: 'rag_search(query) + vfs_cat(file, start, end)',
      desc: 'Executes macro vector search to locate the primary exported functions, followed by exact line inspections with vfs_cat to verify algorithmic depth.',
      checks: [
        'Semantic routing to business logic modules',
        'Verification of concrete function bodies rather than skeleton stubs',
        'Absence of hallucinated feature claims',
      ],
    },
    {
      title: '3. Test Coverage & Verification Invariants',
      weight: '25 Points',
      tool: 'vfs_grep(pattern, directory)',
      desc: 'Runs ultra-fast regex searches for test frameworks, test(), it(), expect(), and assert statements, cross-verifying them against target source modules.',
      checks: [
        'Detection of automated test runners and suites',
        'Verification of test assertions with exact line citations',
        'Direct connection between unit tests and core contracts',
      ],
    },
    {
      title: '4. Specifications & Documentation Compliance',
      weight: '20 Points',
      tool: 'vfs_grep(#) + vfs_cat(README.md)',
      desc: 'Verifies installation guides, API references, architecture diagrams, and specification adherence.',
      checks: [
        'Clear setup guides and runnable examples',
        'Architecture specification documentation',
        'Track compliance guidelines adherence',
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-indigo-400" />
          Autonomous Evaluation Rubric Standard
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Every point awarded by the autonomous reviewer is backed by 100% verified source line citations cross-checked by the in-memory VFS verification harness.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {rubrics.map((r, idx) => (
          <div key={idx} className="border border-zinc-800/80 rounded-xl p-6 bg-zinc-950/60 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-100">{r.title}</h2>
              <span className="px-2.5 py-1 rounded-full bg-indigo-950 text-indigo-400 text-xs font-mono font-bold border border-indigo-800">
                {r.weight}
              </span>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">{r.desc}</p>

            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 pt-1">
              <span className="text-zinc-500">Core Tool Primitive:</span>
              <code className="px-2 py-0.5 rounded bg-zinc-900 text-indigo-300 border border-zinc-800">
                {r.tool}
              </code>
            </div>

            <div className="pt-2 border-t border-zinc-800/50 space-y-1">
              <span className="text-[11px] font-mono text-zinc-500 uppercase">Verification Checks:</span>
              <ul className="text-xs text-zinc-400 space-y-1 list-disc list-inside">
                {r.checks.map((chk, i) => (
                  <li key={i}>{chk}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

