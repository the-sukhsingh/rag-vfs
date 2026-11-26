/**
 * Property-based tests (fast-check) for the citation grounding harness.
 * These complement the example-based suites in core.test.ts and grounding.test.ts: instead of a
 * handful of hand-written documents, each property is checked against many generated inputs.
 *
 * Run: node ../node_modules/jiti/bin/jiti.js src/__tests__/properties.test.ts
 */
import fc from 'fast-check';
import { VirtualFileSystem } from '../vfs.js';
import { VerificationHarness } from '../verification.js';

let failures = 0;
function property(name: string, prop: fc.IPropertyWithHooks<unknown>, runs = 200) {
  try {
    fc.assert(prop as fc.IPropertyWithHooks<any>, { numRuns: runs, seed: 20260125 });
    console.log(`  ok  ${name}`);
  } catch (err) {
    failures++;
    console.log(`  FAIL ${name}\n${(err as Error).message.split('\n').slice(0, 8).join('\n')}`);
  }
}

// Distinct, stem-stable vocabularies so a claim either matches its source line or clearly does not.
const VOCAB_A = ['refund', 'customer', 'purchase', 'invoice', 'billing', 'account', 'credit', 'subscription', 'payment', 'policy', 'contract', 'renewal', 'invoice', 'support'];
const VOCAB_B = ['galaxy', 'volcano', 'orchestra', 'telescope', 'glacier', 'harvest', 'lantern', 'meadow', 'compass', 'harbor', 'sculpture', 'thunder'];
const words = (vocab: string[], min: number, max: number) => fc.array(fc.constantFrom(...vocab), { minLength: min, maxLength: max }).map((w) => [...new Set(w)].join(' '));
const lineArb = words(VOCAB_A, 5, 9).filter((l) => l.split(' ').length >= 4);
const fileName = fc.stringMatching(/^[a-z][a-z0-9_-]{0,12}$/).map((n) => `${n}.md`);

console.log('Citation parsing');

property(
  'a well-formed [file:start-end] citation is parsed back with the same numbers',
  fc.property(fileName, fc.integer({ min: 1, max: 5000 }), fc.integer({ min: 0, max: 400 }), (file, start, extra) => {
    const end = start + extra;
    const found = VerificationHarness.extractCitations(`The answer is here [${file}:${start}-${end}].`);
    return found.length === 1 && found[0].filePath === file && found[0].startLine === start && found[0].endLine === end;
  }),
);

property(
  'whatever the text, every parsed citation has 1 <= start <= end',
  fc.property(fc.string({ maxLength: 300 }), fc.integer({ min: 0, max: 900 }), fc.integer({ min: 0, max: 900 }), (noise, a, b) => {
    const text = `${noise} [a.md:${a}-${b}] ${noise} [src/b.ts#L${b}-L${a}]`;
    return VerificationHarness.extractCitations(text).every((c) => c.startLine >= 1 && c.endLine >= c.startLine);
  }),
);

console.log('Verification');

property(
  'a line quoted verbatim from a document and cited at its own line number is verified',
  fc.property(fc.array(lineArb, { minLength: 3, maxLength: 12 }), fc.nat(), fileName, (lines, pick, file) => {
    const vfs = new VirtualFileSystem();
    vfs.mount('/', { [file]: lines.join('\n') });
    const i = pick % lines.length;
    const [c] = VerificationHarness.extractCitations(`[${file}:${i + 1}]`, vfs);
    const result = VerificationHarness.verifyCitation(c, vfs, undefined, lines[i]);
    return result.state === 'verified';
  }),
);

property(
  'a claim that shares no content words with the document is never reported as verified',
  fc.property(fc.array(lineArb, { minLength: 3, maxLength: 12 }), words(VOCAB_B, 5, 8), fileName, (lines, claim, file) => {
    fc.pre(claim.split(' ').length >= 4);
    const vfs = new VirtualFileSystem();
    vfs.mount('/', { [file]: lines.join('\n') });
    const [c] = VerificationHarness.extractCitations(`[${file}:1-${lines.length}]`, vfs);
    const result = VerificationHarness.verifyCitation(c, vfs, undefined, claim);
    return result.state !== 'verified';
  }),
);

property(
  'a citation to a file that is not mounted is never reported as verified',
  fc.property(fileName, fc.integer({ min: 1, max: 50 }), words(VOCAB_B, 5, 8), (file, line, claim) => {
    const vfs = new VirtualFileSystem();
    vfs.mount('/', { 'real.md': VOCAB_A.join('\n') });
    const [c] = VerificationHarness.extractCitations(`[missing-${file}:${line}]`, vfs);
    return VerificationHarness.verifyCitation(c, vfs, undefined, claim).state !== 'verified';
  }),
);

property(
  'a citation pointing at the wrong lines is corrected to lines that contain the claim',
  fc.property(fc.array(lineArb, { minLength: 8, maxLength: 14 }), fc.nat(), fileName, (rawLines, pick, file) => {
    // make the target line unique so the correct location is unambiguous
    const lines = rawLines.map((l, i) => `${l} section${String.fromCharCode(97 + (i % 26))}${i}`);
    const target = pick % lines.length;
    const wrong = (target + 4) % lines.length;
    const vfs = new VirtualFileSystem();
    vfs.mount('/', { [file]: lines.join('\n') });
    const [c] = VerificationHarness.extractCitations(`[${file}:${wrong + 1}]`, vfs);
    const result = VerificationHarness.verifyCitation(c, vfs, undefined, lines[target]);
    if (result.state === 'verified') return wrong === target;
    if (result.state !== 'auto_corrected') return false;
    const fixed = result.correctedLines;
    return !!fixed && fixed.start <= target + 1 && fixed.end >= target + 1;
  }),
);

if (failures) {
  console.log(`\n${failures} property test(s) failed`);
  process.exit(1);
}
console.log('\nAll property tests passed');
