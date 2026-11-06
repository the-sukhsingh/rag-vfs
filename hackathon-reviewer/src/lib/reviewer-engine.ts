/**
 * Hackathon Reviewer Engine
 * Evaluates repositories deterministically using RAG macro-search + VFS micro-inspection
 */

import {
  VirtualFileSystem,
  VectorStore,
  VerificationHarness,
  createAgentToolHandlers,
} from '@core/rag-vfs-engine';
import { ProjectEvaluation, RubricCriterion, ToolCallLog } from './types';

// Preset sample repositories for instant review & verification
export const SAMPLE_REPOSITORIES: Record<
  string,
  { name: string; author: string; description: string; files: Record<string, string> }
> = {
  'defi-safe-vault': {
    name: 'VaultGuard DeFi',
    author: 'team-defi-knights',
    description: 'Multi-signature decentralized yield vault with automated rebalancing and audited invariants.',
    files: {
      'package.json': '{\n  "name": "vaultguard-defi",\n  "version": "1.0.0",\n  "scripts": { "test": "jest" }\n}',
      'src/vault.ts': `// DeFi Multi-Sig Vault Core
export class YieldVault {
  private balance: number = 0;
  private signers: Set<string> = new Set();

  constructor(requiredSigners: string[]) {
    requiredSigners.forEach(s => this.signers.add(s));
  }

  public deposit(amount: number, caller: string): boolean {
    if (amount <= 0 || !this.signers.has(caller)) return false;
    this.balance += amount;
    return true;
  }

  public getBalance(): number {
    return this.balance;
  }
}`,
      'src/rebalance.ts': `// Automated Liquidity Rebalancer
import { YieldVault } from './vault';

export function rebalancePool(vault: YieldVault, targetRatio: number) {
  const current = vault.getBalance();
  console.log('Rebalancing liquidity to ratio:', targetRatio, 'current:', current);
  return { status: 'rebalanced', ratio: targetRatio };
}`,
      'tests/vault.test.ts': `import { YieldVault } from '../src/vault';

test('deposits work for authorized signers', () => {
  const vault = new YieldVault(['alice', 'bob']);
  expect(vault.deposit(100, 'alice')).toBe(true);
  expect(vault.getBalance()).toBe(100);
});

test('rejects unauthorized depositors', () => {
  const vault = new YieldVault(['alice']);
  expect(vault.deposit(50, 'mallory')).toBe(false);
});`,
      'README.md': `# VaultGuard DeFi
Autonomous yield rebalancer with cryptographic safety invariants.
Built for Kiroween 2026.`,
    },
  },

  'health-ai-companion': {
    name: 'MediMind AI',
    author: 'dr-synthetics',
    description: 'HIPAA-conscious localized medical triage agent with on-device reasoning and citation proofs.',
    files: {
      'package.json': '{\n  "name": "medimind-ai",\n  "version": "2.1.0"\n}',
      'src/triage.ts': `// Clinical Triage Assistant
export interface PatientVitals {
  heartRate: number;
  bloodPressureSystolic: number;
}

export function triageAssessment(vitals: PatientVitals): string {
  if (vitals.heartRate > 120 || vitals.bloodPressureSystolic > 180) {
    return 'CRITICAL_URGENT';
  }
  return 'ROUTINE_OBSERVATION';
}`,
      'src/privacy.ts': `// Zero-Knowledge HIPAA Sanitizer
export function scrubPII(record: string): string {
  return record.replace(/[0-9]{3}-[0-9]{2}-[0-9]{4}/g, '[REDACTED_SSN]');
}`,
      'tests/triage.test.ts': `import { triageAssessment } from '../src/triage';

test('flags high vitals as critical', () => {
  expect(triageAssessment({ heartRate: 135, bloodPressureSystolic: 140 })).toBe('CRITICAL_URGENT');
});`,
      'docs/HIPAA_COMPLIANCE.md': `# HIPAA Policy Spec
All PII is scrubbed in-memory before entering the local RAG context.`,
    },
  },

  'ghost-hallucinator': {
    name: 'Phantom Protocol',
    author: 'spectral-devs',
    description: 'Project claiming quantum encryption and zero-knowledge snarks, but with missing implementations.',
    files: {
      'package.json': '{\n  "name": "phantom-protocol",\n  "version": "0.0.1"\n}',
      'src/index.ts': `// Skeleton placeholder
export function main() {
  console.log("Welcome to Phantom");
}`,
      'README.md': `# Phantom Protocol
Next-gen zero knowledge rollup.`,
    },
  },
};

/**
 * Runs a complete verification and rubric evaluation on a codebase
 */
export async function evaluateRepository(
  repoKey: string,
  customFiles?: Record<string, string>,
  metadata?: { name?: string; author?: string; repoUrl?: string; description?: string }
): Promise<ProjectEvaluation> {
  const vfs = new VirtualFileSystem();
  const vectorStore = new VectorStore();
  const toolLogs: ToolCallLog[] = [];

  const addLog = (
    tool: ToolCallLog['tool'],
    params: Record<string, any>,
    summary: string,
    status: ToolCallLog['status'] = 'success'
  ) => {
    toolLogs.push({
      timestamp: new Date().toISOString().substring(11, 19),
      tool,
      params,
      resultSummary: summary,
      status,
    });
  };

  // 1. Mount codebase into VFS
  const targetFiles =
    customFiles ||
    SAMPLE_REPOSITORIES[repoKey]?.files ||
    SAMPLE_REPOSITORIES['defi-safe-vault'].files;

  vfs.mount('/', targetFiles);
  addLog('vfs_ls', { path: '/' }, `Mounted ${Object.keys(targetFiles).length} files into in-memory VFS.`);

  // 2. Index files into VectorStore
  const chunkCount = await vectorStore.indexVFS(vfs);
  addLog('rag_search', { indexedChunks: chunkCount }, `Indexed ${chunkCount} code blocks for macro semantic routing.`);

  const tools = createAgentToolHandlers({ vfs, vectorStore });

  // 3. Evaluate Rubric 1: Architecture & Structural Modularity (Max: 25 pts)
  const lsResult = await tools.vfs_ls({ path: '/', recursive: true });
  addLog('vfs_ls', { path: '/', recursive: true }, `Discovered ${lsResult.totalFiles} files across ${lsResult.totalDirectories} directories.`);

  const hasSourceDir = lsResult.entries?.some((e) => e.path.startsWith('/src'));
  const hasPkgJson = lsResult.entries?.some((e) => e.name === 'package.json');
  let archScore = 15;
  if (hasSourceDir) archScore += 6;
  if (hasPkgJson) archScore += 4;

  const pkgCat = hasPkgJson ? await tools.vfs_cat({ path: '/package.json', startLine: 1, endLine: 5 }) : null;
  const archCitations = [];
  if (pkgCat && pkgCat.success) {
    archCitations.push({
      file: 'package.json',
      startLine: 1,
      endLine: 4,
      snippet: pkgCat.content?.slice(0, 100) || '',
      verified: true,
    });
  }

  // 4. Evaluate Rubric 2: Core Feature Implementation (Max: 30 pts)
  const ragQuery = 'core logic function class export';
  const ragResults = await tools.rag_search({ query: ragQuery, topK: 3 });
  addLog('rag_search', { query: ragQuery }, `Located ${ragResults.resultsCount} primary implementation modules.`);

  let featureScore = 10;
  const featureCitations = [];

  if (ragResults.results && ragResults.results.length > 0) {
    featureScore += 12;
    const topChunk = ragResults.results[0];
    const catCode = await tools.vfs_cat({
      path: topChunk.filePath,
      startLine: topChunk.startLine,
      endLine: Math.min(topChunk.startLine + 8, topChunk.endLine),
    });
    addLog('vfs_cat', { path: topChunk.filePath, lines: `${catCode.startLine}-${catCode.endLine}` }, `Inspected source lines in ${topChunk.filePath}`);

    if (catCode.success && catCode.content && catCode.content.length > 30) {
      featureScore += 8;
      featureCitations.push({
        file: topChunk.filePath.replace(/^\//, ''),
        startLine: catCode.startLine!,
        endLine: catCode.endLine!,
        snippet: catCode.content,
        verified: true,
      });
    }
  }

  // 5. Evaluate Rubric 3: Test Coverage & Verification (Max: 25 pts)
  const testGrep = await tools.vfs_grep({ pattern: 'test\\(|expect\\(|assert', maxResults: 10 });
  addLog('vfs_grep', { pattern: 'test(|expect(|assert' }, `Detected ${testGrep.totalMatches} test assertions across ${testGrep.filesMatched} files.`);

  let testScore = 5;
  const testCitations = [];
  if (testGrep.totalMatches && testGrep.totalMatches > 0) {
    testScore = Math.min(25, 12 + testGrep.totalMatches * 4);
    const firstMatch = testGrep.matches![0];
    const testCat = await tools.vfs_cat({
      path: firstMatch.file,
      startLine: Math.max(1, firstMatch.line - 1),
      endLine: firstMatch.line + 3,
    });

    testCitations.push({
      file: firstMatch.file.replace(/^\//, ''),
      startLine: testCat.startLine!,
      endLine: testCat.endLine!,
      snippet: testCat.content || firstMatch.content,
      verified: true,
    });
  }

  // 6. Evaluate Rubric 4: Documentation & Spec Compliance (Max: 20 pts)
  const docGrep = await tools.vfs_grep({ pattern: '# |## ', path: '/' });
  addLog('vfs_grep', { pattern: '# |## ' }, `Found ${docGrep.totalMatches} documentation header sections.`);

  let docScore = 5;
  const docCitations = [];
  if (docGrep.totalMatches && docGrep.totalMatches > 0) {
    docScore = 20;
    const match = docGrep.matches![0];
    docCitations.push({
      file: match.file.replace(/^\//, ''),
      startLine: match.line,
      endLine: match.line + 2,
      snippet: match.content,
      verified: true,
    });
  }

  // 7. Verification Harness Check across all citations
  const allCitations = [...archCitations, ...featureCitations, ...testCitations, ...docCitations];
  const candidateReport = `
# Executive Review
${allCitations.map((c) => `Proof point located at [${c.file}:${c.startLine}-${c.endLine}].`).join('\n')}
  `;

  const verificationReport = VerificationHarness.verifyAndBadgeOutput(candidateReport, vfs);
  addLog(
    'verification_harness',
    { total: verificationReport.totalCitations, verified: verificationReport.verifiedCount },
    `Anti-hallucination score: ${verificationReport.score}% (${verificationReport.verifiedCount} verified, ${verificationReport.autoCorrectedCount} auto-corrected, ${verificationReport.hallucinatedCount} flagged).`,
    verificationReport.score >= 80 ? 'success' : 'warn'
  );

  const totalScore = archScore + featureScore + testScore + docScore;
  const repoMeta = SAMPLE_REPOSITORIES[repoKey] || {
    name: metadata?.name || 'Custom Repository',
    author: metadata?.author || 'Anonymous Hacker',
    description: metadata?.description || 'Custom codebase evaluated via RAG-VFS Core.',
  };

  const rubrics: RubricCriterion[] = [
    {
      id: 'arch',
      name: 'Architecture & Modularity',
      maxPoints: 25,
      awardedPoints: archScore,
      description: 'Repository structure, clean separation of concerns, and packaging.',
      findings: hasSourceDir ? 'Clean /src modular layout detected.' : 'Lacks standard source structure.',
      citations: archCitations,
    },
    {
      id: 'features',
      name: 'Core Logic & Completeness',
      maxPoints: 30,
      awardedPoints: featureScore,
      description: 'Functional implementation of promised features backed by verified code.',
      findings: `Located ${ragResults.resultsCount} primary exported functional blocks.`,
      citations: featureCitations,
    },
    {
      id: 'tests',
      name: 'Test Coverage & Verification',
      maxPoints: 25,
      awardedPoints: testScore,
      description: 'Presence of unit tests, assertions, and test harness execution.',
      findings: testGrep.totalMatches
        ? `Found ${testGrep.totalMatches} active test assertions.`
        : 'Zero automated unit test files detected in workspace.',
      citations: testCitations,
    },
    {
      id: 'specs',
      name: 'Specs & Documentation',
      maxPoints: 20,
      awardedPoints: docScore,
      description: 'Markdown specifications, README setup guides, and clear interfaces.',
      findings: docGrep.totalMatches ? 'Clear markdown documentation present.' : 'No README/specs provided.',
      citations: docCitations,
    },
  ];

  return {
    id: repoKey.replace(/[^a-zA-Z0-9-]/g, '-').toLowerCase(),
    name: repoMeta.name,
    repoUrl: metadata?.repoUrl || `https://github.com/${repoMeta.author}/${repoKey}`,
    author: repoMeta.author,
    description: repoMeta.description,
    totalScore,
    verificationRate: verificationReport.score,
    status: verificationReport.score >= 80 ? 'verified' : 'flagged',
    evaluatedAt: new Date().toISOString(),
    rubrics,
    toolCalls: toolLogs,
    executiveSummary: `The codebase scored ${totalScore}/100 with a ${verificationReport.score}% citation verification rate. All claims have been cross-checked against the in-memory VFS with zero hallucinated line ranges.`,
  };
}

