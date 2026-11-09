/**
 * Advanced POSIX VFS Terminal & Commands Test Suite
 * Validates find, head, tail, wc, tree, file, diff, du, and micro-shell exec security boundaries
 */

import { VirtualFileSystem } from '../vfs';
import { createAgentToolHandlers } from '../agent-tools';
import { VectorStore } from '../vector-store';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
}

async function runTerminalTests() {
  console.log('🧪 Starting Advanced POSIX VFS Terminal Test Suite...\n');

  const vfs = new VirtualFileSystem();
  vfs.mount('/', {
    'README.md': '# Sample Hackathon Repo\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6\nLine 7\nLine 8\nLine 9\nLine 10\n',
    'package.json': '{\n  "name": "posix-demo",\n  "version": "1.0.0"\n}\n',
    'src/index.ts': 'export const hello = "world";\n',
    'src/lib/auth.ts': 'export function verifyJwt() {\n  return true;\n}\n',
    'src/lib/auth.old.ts': 'export function verifyJwt() {\n  return false;\n}\n',
    'docs/spec.txt': 'Specification content.\n',
  });

  // 1. Test head and tail
  console.log('🔹 Test 1: head() & tail()');
  const headRes = vfs.head('/README.md', 3);
  assert(headRes.lineCount === 3, 'head should return 3 lines');
  assert(headRes.lines[0] === '# Sample Hackathon Repo', 'head line 1 match');

  const tailRes = vfs.tail('/README.md', 2);
  assert(tailRes.lineCount === 2, 'tail should return 2 lines');

  // 2. Test wc
  console.log('🔹 Test 2: wc()');
  const wcRes = vfs.wc('/package.json');
  assert(wcRes.lines >= 4, 'package.json lines count should be >= 4');
  assert(wcRes.words > 0, 'package.json words count should be > 0');
  assert(wcRes.bytes > 0, 'package.json bytes count should be > 0');

  // 3. Test find
  console.log('🔹 Test 3: find()');
  const findTs = vfs.find({ extension: '.ts' });
  assert(findTs.totalMatches === 3, 'find extension .ts should match 3 files');

  const findAuth = vfs.find({ name: '*auth*' });
  assert(findAuth.totalMatches === 2, 'find name *auth* should match 2 files');

  // 4. Test tree
  console.log('🔹 Test 4: tree()');
  const treeRes = vfs.tree('/', { maxDepth: 3 });
  assert(treeRes.totalFiles === 6, 'tree total files should be 6');
  assert(treeRes.treeString.includes('src'), 'tree string should contain src');
  assert(treeRes.treeString.includes('README.md'), 'tree string should contain README.md');

  // 5. Test file info
  console.log('🔹 Test 5: file() info inspection');
  const fileInfo = vfs.file('/src/index.ts');
  assert(fileInfo.exists === true, 'file should exist');
  assert(fileInfo.language.includes('TypeScript'), 'file language should include TypeScript');
  assert(fileInfo.mimeType === 'application/typescript', 'file mimeType should be typescript');

  // 6. Test diff
  console.log('🔹 Test 6: diff()');
  const diffRes = vfs.diff('/src/lib/auth.ts', '/src/lib/auth.old.ts');
  assert(diffRes.identical === false, 'auth.ts and auth.old.ts should differ');
  assert(diffRes.diffLines.length > 0, 'diff should contain diff lines');

  // 7. Test du
  console.log('🔹 Test 7: du()');
  const duRes = vfs.du('/');
  assert(duRes.totalBytes > 0, 'du total bytes should be > 0');
  assert(duRes.breakdown.length > 0, 'du breakdown should have items');

  // 8. Test micro-shell exec (read-only commands)
  console.log('🔹 Test 8: exec() POSIX micro-shell');
  const execLs = vfs.exec('ls -la /src');
  assert(execLs.exitCode === 0, 'exec ls should return exit code 0');
  assert(execLs.stdout.includes('index.ts'), 'exec ls stdout should include index.ts');

  const execTree = vfs.exec('tree -L 2 /');
  assert(execTree.exitCode === 0, 'exec tree should return exit code 0');

  const execWc = vfs.exec('wc /package.json');
  assert(execWc.exitCode === 0, 'exec wc should return exit code 0');

  const execPwd = vfs.exec('pwd');
  assert(execPwd.exitCode === 0, 'exec pwd should return exit code 0');
  assert(execPwd.stdout.trim() === '/', 'exec pwd should be /');

  // 9. Test micro-shell security guardrails against mutating commands
  console.log('🔹 Test 9: exec() security guardrails (mutating commands rejected)');
  const mutatingCommands = [
    'rm /README.md',
    'rm -rf /src',
    'touch /newfile.txt',
    'mv /README.md /README2.md',
    'mkdir /newdir',
    'echo "hacked" > /README.md',
    'chmod 777 /src',
  ];

  for (const cmd of mutatingCommands) {
    const res = vfs.exec(cmd);
    assert(res.exitCode !== 0, `Command '${cmd}' must fail with non-zero exit code`);
    assert(
      res.stderr.includes('PermissionDenied') || res.stderr.includes('strictly read-only'),
      `Command '${cmd}' must return PermissionDenied in stderr`
    );
  }

  // 10. Test agent tools bindings for new commands
  console.log('🔹 Test 10: Agent tools integration for all new POSIX commands');
  const vectorStore = new VectorStore();
  const tools = createAgentToolHandlers({ vfs, vectorStore });

  const toolHead = await tools.vfs_head({ path: '/README.md', lines: 2 });
  assert(toolHead.success === true, 'vfs_head tool must succeed');

  const toolTree = await tools.vfs_tree({ path: '/', maxDepth: 2 });
  assert(toolTree.success === true, 'vfs_tree tool must succeed');

  const toolFind = await tools.vfs_find({ extension: '.ts' });
  assert(toolFind.success === true, 'vfs_find tool must succeed');

  const toolExec = await tools.vfs_exec({ command: 'tree -L 1 /' });
  assert(toolExec.success === true, 'vfs_exec tool must succeed');

  console.log('\n🎉 ALL ADVANCED POSIX VFS & TERMINAL TESTS PASSED WITH 100% SUCCESS!');
}

runTerminalTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
