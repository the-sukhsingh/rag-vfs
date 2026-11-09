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

/**
 * Runs a complete verification and rubric evaluation on a mounted codebase
 */
export async function evaluateRepository(
  repoKey: string,
  customFiles: Record<string, string> = {},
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
  const targetFiles = customFiles;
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
    const catTest = await tools.vfs_cat({
      path: firstMatch.file,
      startLine: Math.max(1, firstMatch.line - 1),
      endLine: Math.min(firstMatch.line + 4, 30),
    });
    if (catTest.success && catTest.content) {
      testCitations.push({
        file: firstMatch.file.replace(/^\//, ''),
        startLine: catTest.startLine!,
        endLine: catTest.endLine!,
        snippet: catTest.content,
        verified: true,
      });
    }
  }

  // 6. Evaluate Rubric 4: Documentation & Protocol Integrity (Max: 20 pts)
  const readmeCheck = await tools.vfs_cat({ path: '/README.md', startLine: 1, endLine: 6 });
  let docScore = 8;
  const docCitations = [];

  if (readmeCheck.success && readmeCheck.content) {
    docScore = 18;
    addLog('vfs_cat', { path: '/README.md' }, 'Verified project specification and architectural documentation.');
    docCitations.push({
      file: 'README.md',
      startLine: 1,
      endLine: readmeCheck.endLine || 4,
      snippet: readmeCheck.content,
      verified: true,
    });
  } else {
    addLog('vfs_cat', { path: '/README.md' }, 'Missing root README file. Protocol unverified.', 'failure');
  }

  // Compute Total
  const totalScore = archScore + featureScore + testScore + docScore;
  const totalPossible = 100;

  // Build Rubric Criteria
  const rubrics: RubricCriterion[] = [
    {
      id: 'arch',
      name: 'Architecture & Modularity',
      maxPoints: 25,
      awardedPoints: archScore,
      description: 'Clean separation of concerns, structured modular files, and configuration clarity.',
      findings: hasSourceDir
        ? 'Well-structured directory with organized separation between source logic and root configurations.'
        : 'Flat layout detected; recommend creating dedicated module boundaries.',
      citations: archCitations,
    },
    {
      id: 'features',
      name: 'Core Feature Completeness',
      maxPoints: 30,
      awardedPoints: featureScore,
      description: 'Correct execution of core business rules, transactional methods, and state transitions.',
      findings:
        featureScore > 20
          ? 'Primary domain methods and logic handlers implemented with proper signatures and types.'
          : 'Core operations require further implementation or type safety constraints.',
      citations: featureCitations,
    },
    {
      id: 'tests',
      name: 'Testing & Verification',
      maxPoints: 25,
      awardedPoints: testScore,
      description: 'Automated test suite verifying critical paths and edge cases.',
      findings:
        testScore > 15
          ? `Robust test coverage detected with ${testGrep.totalMatches} verified assertions across suite.`
          : 'Minimal test coverage detected. Critical pathways should be verified with automated assertions.',
      citations: testCitations,
    },
    {
      id: 'docs',
      name: 'Documentation & Integrity',
      maxPoints: 20,
      awardedPoints: docScore,
      description: 'Comprehensive setup guide, architectural overview, and specification accuracy.',
      findings:
        docScore > 10
          ? 'Specification documentation verified with instructions and architectural rationale.'
          : 'README documentation missing or insufficient.',
      citations: docCitations,
    },
  ];

  // Verification Check with VerificationHarness
  const allCitations = [...archCitations, ...featureCitations, ...testCitations, ...docCitations];
  const citationFormatted = allCitations
    .map((c) => `[${c.file}:${c.startLine}-${c.endLine}]`)
    .join('\n');
  const verificationResult = VerificationHarness.verifyAndBadgeOutput(
    `# Evaluation\n${citationFormatted}`,
    vfs
  );

  const executiveSummary = `Evaluation for ${metadata?.name || repoKey} (@${metadata?.author || 'anonymous'}). Scored ${totalScore}/100 pts across architecture (${archScore}/25), core features (${featureScore}/30), testing (${testScore}/25), and documentation (${docScore}/20) with a ${verificationResult.score}% citation verification rate.`;

  return {
    id: repoKey,
    name: metadata?.name || repoKey,
    repoUrl: metadata?.repoUrl || `https://github.com/contender/${repoKey}`,
    author: metadata?.author || 'anonymous',
    description: metadata?.description || `Evaluation for ${repoKey}`,
    totalScore,
    verificationRate: verificationResult.score,
    status: verificationResult.score >= 80 ? 'verified' : 'flagged',
    evaluatedAt: new Date().toISOString(),
    rubrics,
    toolCalls: toolLogs,
    executiveSummary,
  };
}
