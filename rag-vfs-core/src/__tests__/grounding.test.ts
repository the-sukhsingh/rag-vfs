/**
 * Grounding test suite: citation parsing, claim-level verification, auto-correction,
 * keyword search and VFS robustness with real-world documents and model output.
 */

import { VirtualFileSystem } from '../vfs.js';
import { VerificationHarness } from '../verification.js';

let failures = 0;
function check(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✅ ${message}`);
  } else {
    failures++;
    console.log(`  ❌ ${message}`);
  }
}

const policy = [
  '# Refund & Cancellation Policy', //            1
  '', //                                            2
  '## 14-Day Money Back Guarantee', //              3
  'You can request a full refund within 14 days of purchase.', // 4
  'Refunds are returned to the original payment method.', //      5
  '', //                                            6
  '## After 14 Days', //                            7
  'After 14 days, refunds are prorated for the unused months.', // 8
  'Contact billing@acme.io to cancel your subscription.', //      9
].join('\r\n');

const pricing = [
  '# Pricing Plans', //                             1
  '', //                                            2
  '## Starter', //                                  3
  '* Price: $29 / month', //                        4
  '* Up to 3 seats', //                             5
  '', //                                            6
  '## Pro (PRO-42)', //                             7
  '* Price: $49 / month', //                        8
  '* Unlimited seats and SSO', //                   9
].join('\n');

const deck = [
  'Introduction to Probability', //                 1
  'A standard deck has 52 cards.', //               2
  '26 Red Cards', //                                3
  '13 ♥ Hearts → A, 2–10, J, Q, K', //              4
  '13 ♦ Diamonds → A, 2–10, J, Q, K', //            5
  '26 Black Cards', //                              6
  '13 ♠ Spades → A, 2–10, J, Q, K', //              7
  '13 ♣ Clubs → A, 2–10, J, Q, K', //               8
  'Sample Space', //                                9
  'The sample space is the set of all possible outcomes of a probabilistic experiment.', // 10
  'Examples:', //                                   11
  '- Rolling a Die → { 1, 2, 3, 4, 5, 6 }', //      12
  'If you roll a die, the probability of rolling a 3 is:', // 13
  'P(rolling a 3) = Number of favorable outcomes (1) / Total number of outcomes (6)', // 14
  '= 1/6 ≈ 0.1667', //                              15
].join('\n');

const vfs = new VirtualFileSystem();
vfs.mount('/', {
  'Refund Policy (2024).pdf': policy,
  'pricing.md': pricing,
  'Probability-short.pdf': deck,
  'faq-ja.txt': '返金は購入後14日以内に申請できます。\nサポートは平日のみ対応します。',
  'price$list.md': 'Gold costs $99.',
});

const verify = (text: string) => VerificationHarness.verifyAndBadgeOutput(text, vfs);
const states = (text: string) => verify(text).citations.map((c) => c.state);

console.log('\n🔹 Citation parsing');
{
  const cites = VerificationHarness.extractCitations(
    'a [Refund Policy (2024).pdf:4-5] b 【pricing.md:8】 c [pricing.md#L8–L9] d [pricing.md, lines 4-5] ' +
      'e [FILE: pricing.md | LINES: 3-4] f [VERIFIED (Auto-Corrected): pricing.md#L7-L8] g [pricing.md] ' +
      'h [see example.com] i [e.g. this] j [pricing.md:9-7]',
    vfs
  );
  check(cites.length === 8, `parses 8 citations, ignores prose in brackets (got ${cites.length})`);
  check(cites[0].filePath === 'Refund Policy (2024).pdf', 'file names with spaces and parentheses');
  check(cites[1].startLine === 8 && cites[1].endLine === 8, 'full-width brackets and single-line ranges');
  check(cites[2].endLine === 9, 'Unicode dashes and L prefixes');
  check(cites[3].startLine === 4 && cites[3].endLine === 5, '"lines 4-5" form');
  check(cites[6].hasLineRange === false, 'file-only citation');
  check(cites[7].startLine === 7 && cites[7].endLine === 9, 'reversed range is normalized');
}

console.log('\n🔹 Claim-level verification');
check(states('A full refund is available within 14 days [Refund Policy (2024).pdf:4-4].')[0] === 'verified', 'supported claim is verified');
check(
  states('Red cards are the hearts and diamonds suits, 13 of each, for 26 red cards [Probability-short.pdf:3-5].')[0] === 'verified',
  'paraphrased claim is verified'
);
check(
  states('The probability of rolling a 6 on a fair die is 1/6, about 16.7% [Probability-short.pdf:13-15].')[0] === 'verified',
  'derived figure (16.7%) with matching source figures is verified'
);
check(
  states('A sample space is the set of all possible outcomes of an experiment. [Probability-short.pdf:10-10]')[0] === 'verified',
  'citation placed after the sentence end'
);
check(states('Refunds go back to the original payment method [Refund Policy (2024).pdf:3-3].')[0] === 'verified', 'off-by-two citation is within tolerance');
{
  const r = verify('The Pro plan costs $49 per month [pricing.md:1-3].');
  check(r.citations[0].state === 'auto_corrected', 'wrong lines are auto-corrected');
  check(r.badgedText.includes('pricing.md#L7-L8') || r.badgedText.includes('pricing.md#L8-L8'), `corrected to the price lines (${r.badgedText})`);
}
{
  const r = verify('The Pro plan costs $59 per month [pricing.md:8-8].');
  check(r.citations[0].state === 'hallucinated' && r.score === 0, 'wrong price is rejected');
}
{
  const r = verify('Unused months are prorated after 14 days [pricing.md:1-9].');
  check(r.citations[0].state === 'auto_corrected' && r.citations[0].correctedFilePath === 'Refund Policy (2024).pdf', 'claim found in another file is re-attributed');
}
check(states('We offer a lifetime warranty on all hardware [pricing.md:1-9].')[0] === 'hallucinated', 'unsupported claim is rejected');
check(states('Refunds are possible within 14 days [refund-policy-2024.pdf:4-4].')[0] === 'verified', 'loosely written file name resolves');
check(states('Contact billing to cancel [Refund Policy (2024).pdf].')[0] === 'auto_corrected', 'file-only citation gets exact lines');
{
  const r = verify('Starter is $29 [pricing.md:4-4] and Pro is $49 [pricing.md:8-8].');
  check(r.verifiedCount === 2, 'two citations in one sentence are checked separately');
}
check(states('返金は14日以内に申請できます [faq-ja.txt:1-1]。')[0] === 'verified', 'CJK claim is verified');
check(verify('Gold costs $99 [price$list.md:1-1].').badgedText.includes('[VERIFIED: price$list.md#L1-L1]'), '"$" in file names survives badging');
{
  const code = new VirtualFileSystem();
  code.mount('/', { 'src/auth.ts': '// Auth\nexport function auth() {\n  const token = "x";\n  return token;\n}' });
  const r = VerificationHarness.verifyAndBadgeOutput('Token at [src/auth.ts:20-22]:\n```ts\nexport function auth() {\n```', code);
  check(r.citations[0].state === 'auto_corrected', 'code snippet citations still auto-correct');
}
check(verify('No citations here.').score === 100, 'uncited text keeps score 100');

console.log('\n🔹 Keyword search');
{
  const hits = vfs.searchKeywords('How much does PRO-42 cost?');
  check(hits[0]?.file === '/pricing.md' && hits[0].line === 7, `code token PRO-42 found (${hits[0]?.file}:${hits[0]?.line})`);
  const refund = vfs.searchKeywords('can I get refunded after 14 days');
  check(refund[0]?.file === '/Refund Policy (2024).pdf', 'stemming: "refunded" finds "refunds"');
  check(vfs.searchKeywords('返金 14日').length > 0, 'CJK search');
  check(vfs.searchKeywords('what is it').length === 0, 'stopword-only query returns nothing');
  check(vfs.searchKeywords('price', { path: '/pricing.md', maxResults: 10 }).every((h) => h.file === '/pricing.md'), 'path filter');
}

console.log('\n🔹 VFS robustness');
{
  const g = vfs.grep(/Price/g);
  check(g.totalMatches === 2, `grep with a /g regex finds every match (got ${g.totalMatches})`);
  check(vfs.grep('$49 (').totalMatches === 0 && vfs.grep('(PRO-42').totalMatches === 1, 'invalid pattern strings match literally');
  check(vfs.stat('/faq-ja.txt').size! > 50, 'byte size counts UTF-8 bytes without Buffer');
  check(vfs.resolvePath('REFUND POLICY 2024.PDF') === '/Refund Policy (2024).pdf', 'resolvePath tolerates case and punctuation');
  check(vfs.cat('/Refund Policy (2024).pdf', 4, 4).content === 'You can request a full refund within 14 days of purchase.', 'CRLF documents split cleanly');
}

console.log(failures === 0 ? '\n🎉 ALL GROUNDING TESTS PASSED' : `\n❌ ${failures} grounding test(s) failed`);
if (failures > 0) process.exit(1);
