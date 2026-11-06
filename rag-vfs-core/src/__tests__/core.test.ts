/**
 * Core Engine Test Suite
 * Validates VFS, VectorStore, and Two-Pass Auto-Correction Verification Harness
 */

import { VirtualFileSystem } from '../vfs.ts';
import { VectorStore } from '../vector-store.ts';
import { VerificationHarness } from '../verification.ts';
import { DeterministicLocalEmbeddingProvider } from '../embeddings.ts';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

async function runTests() {
  console.log('🧪 Starting RAG-VFS Core Test Suite...\n');

  // 1. VFS Primitives Test
  console.log('🔹 Test 1: VirtualFileSystem (mount, ls, cat, grep, stat)');
  const vfs = new VirtualFileSystem();
  vfs.mount('/', {
    'package.json': '{\n  "name": "sample-project",\n  "version": "1.0.0"\n}',
    'src/index.ts': 'import { auth } from "./auth";\n\nexport function main() {\n  console.log("App started");\n  auth();\n}',
    'src/auth.ts': '// Auth module\nexport function auth() {\n  const token = "secret_jwt";\n  return token;\n}',
    'tests/auth.test.ts': 'import { auth } from "../src/auth";\n\ntest("auth returns token", () => {\n  expect(auth()).toBe("secret_jwt");\n});',
  });

  // Test ls
  const rootLs = vfs.ls('/');
  assert(rootLs.entries.length === 3, 'Root ls should list package.json, src, tests');
  assert(rootLs.totalFiles === 1, 'Root ls should have 1 file at root');
  assert(rootLs.totalDirectories === 2, 'Root ls should have 2 subdirectories');

  const recursiveLs = vfs.ls('/', { recursive: true });
  assert(recursiveLs.totalFiles === 4, 'Recursive ls should find all 4 mounted files');

  // Test cat with line ranges
  const catResult = vfs.cat('/src/auth.ts', 2, 4);
  assert(catResult.startLine === 2, 'Cat startLine should be 2');
  assert(catResult.endLine === 4, 'Cat endLine should be 4');
  assert(catResult.numberedLines[0].line === 2, 'First numbered line should be 2');
  assert(catResult.numberedLines[0].text === 'export function auth() {', 'Cat line 2 content match');

  // Test grep
  const grepResult = vfs.grep('secret_jwt');
  assert(grepResult.totalMatches === 2, 'Grep secret_jwt should match in auth.ts and auth.test.ts');
  assert(grepResult.filesMatched === 2, 'Grep secret_jwt should match in 2 files');

  // Test stat
  const stat = vfs.stat('/src/index.ts');
  assert(stat.exists === true, 'Stat index.ts exists');
  assert(stat.isDir === false, 'Stat index.ts is not dir');
  assert(stat.lineCount === 6, 'Stat index.ts has 6 lines');

  console.log('✅ Test 1 Passed: VFS primitives execute accurately.\n');

  // 2. VectorStore Macro-Routing Test
  console.log('🔹 Test 2: VectorStore & Macro Semantic Routing');
  const provider = new DeterministicLocalEmbeddingProvider();
  const vectorStore = new VectorStore(provider);
  const indexedCount = await vectorStore.indexVFS(vfs);
  assert(indexedCount >= 4, 'VectorStore should index all files into chunks');

  const searchResults = await vectorStore.search('jwt authentication token', { topK: 3 });
  console.log('Vector search ranking for "jwt authentication token":');
  for (const res of searchResults) {
    console.log(`  - [Score: ${res.score.toFixed(3)}] ${res.chunk.filePath} (L${res.chunk.startLine}-L${res.chunk.endLine})`);
  }

  assert(searchResults.length > 0, 'Vector search should return relevant chunks');
  assert(
    searchResults[0].chunk.filePath.includes('auth'),
    'Top search result should route to auth file'
  );
  console.log(`✅ Test 2 Passed: Macro vector search routed accurately to '${searchResults[0].chunk.filePath}'.\n`);

  // 3. Verification Harness & Auto-Correction Test
  console.log('🔹 Test 3: Verification Harness & Two-Pass Auto-Correction');

  // Scenario A: Exact accurate citation
  const reportA = VerificationHarness.verifyAndBadgeOutput(
    'The project defines the main runner in [src/index.ts:3-6] with `main` function.',
    vfs
  );
  assert(reportA.verifiedCount === 1, 'Accurate citation should be verified');
  assert(reportA.score === 100, 'Score should be 100%');
  assert(reportA.badgedText.includes('[VERIFIED: src/index.ts#L3-L6]'), 'Badge should be VERIFIED');

  // Scenario B: Hallucinated citation (file does not exist)
  const reportB = VerificationHarness.verifyAndBadgeOutput(
    'The database connects in [src/database.ts:1-10] via Prisma.',
    vfs
  );
  assert(reportB.hallucinatedCount === 1, 'Fake file citation should be flagged as hallucinated');
  assert(reportB.score === 0, 'Score should be 0%');
  assert(reportB.badgedText.includes('[UNVERIFIED: src/database.ts'), 'Badge should be UNVERIFIED');

  // Scenario C: Misaligned line numbers (LLM claims lines 10-12, but actual code is at lines 2-4)
  const candidateText =
    'The authentication token generator is defined at [src/auth.ts:10-12]:\n```typescript\nexport function auth() {\n  const token = "secret_jwt";\n```';
  const reportC = VerificationHarness.verifyAndBadgeOutput(candidateText, vfs);
  assert(reportC.autoCorrectedCount === 1, 'Two-pass harness should auto-correct the line numbers');
  assert(
    reportC.badgedText.includes('[VERIFIED (Auto-Corrected): src/auth.ts#L2-L4]'),
    'Badge should reflect auto-corrected lines L2-L4'
  );
  assert(reportC.score === 100, 'Auto-corrected citations should count toward 100% verification');

  console.log('✅ Test 3 Passed: Verification harness accurately verifies, rejects hallucinations, and auto-corrects misaligned citations.\n');

  // 4. Agent Tools Binding Test
  console.log('🔹 Test 4: Agent Tools Binding (VFS + RAG Tool Handlers)');
  const { createAgentToolHandlers } = await import('../agent-tools.ts');
  const tools = createAgentToolHandlers({ vfs, vectorStore });

  const lsResult = await tools.vfs_ls({ path: '/src' });
  assert(lsResult.success === true, 'vfs_ls tool handler works');
  assert(lsResult.entries!.length === 2, 'vfs_ls returns 2 files in /src');

  const catTool = await tools.vfs_cat({ path: '/src/auth.ts', startLine: 2, endLine: 3 });
  assert(catTool.success === true, 'vfs_cat tool handler works');
  assert(catTool.content!.includes('auth()'), 'vfs_cat content matches');

  const grepTool = await tools.vfs_grep({ pattern: 'secret_jwt' });
  assert(grepTool.success === true, 'vfs_grep tool handler works');
  assert(grepTool.totalMatches === 2, 'vfs_grep returns 2 matches');

  const ragTool = await tools.rag_search({ query: 'jwt token' });
  assert(ragTool.success === true, 'rag_search tool handler works');
  assert(ragTool.results!.length > 0, 'rag_search returns results');

  console.log('✅ Test 4 Passed: Agent tool handlers bound and executed successfully.\n');

  console.log('🎉 ALL CORE ENGINE TESTS PASSED WITH 100% SUCCESS!');
}

runTests().catch((err) => {
  console.error('❌ Test suite failed:', err);
  process.exit(1);
});
