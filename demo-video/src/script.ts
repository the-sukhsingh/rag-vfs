export interface CueSpec {
  text: string;
  /** Optional pronunciation override sent to Sarvam TTS while keeping clean subtitle text */
  ttsText?: string;
}

export interface SceneSpec {
  id: string;
  section: '01 · RAG-VFS Core' | '02 · Docket (Port 3002)' | '03 · Quorum (Port 3001)' | '04 · Summary';
  topic: string;
  subtitlePosition?: 'bottom' | 'top';
  kind: 'motion' | 'video' | 'outro';
  cues: CueSpec[];
}

export const SCENES: SceneSpec[] = [
  // ================= SECTION 1: RAG-VFS CORE =================
  {
    id: 's1_intro',
    section: '01 · RAG-VFS Core',
    topic: 'Monorepo Architecture & Zero-Hallucination Engine',
    kind: 'motion',
    cues: [
      {
        text: 'Meet RAG-VFS Core — a hybrid retrieval engine powering two live apps: Docket on 3002, and Quorum on 3001.',
        ttsText: 'Meet Rag V F S Core — a hybrid retrieval engine powering two live apps: Docket on 3002, and Quorum on 3001.',
      },
    ],
  },
  {
    id: 's2_problem',
    section: '01 · RAG-VFS Core',
    topic: 'The Problem: Pure RAG vs. Pure VFS',
    kind: 'motion',
    cues: [
      {
        text: 'Pure vector RAG loses directory structure and hallucinates line citations.',
        ttsText: 'Pure vector rag loses directory structure and hallucinates line citations.',
      },
      {
        text: 'Pure Virtual File Systems burn massive tokens scanning thousands of files sequentially.',
      },
    ],
  },
  {
    id: 's3_architecture',
    section: '01 · RAG-VFS Core',
    topic: '4-Stage Hybrid Engine & Two-Pass Verification',
    kind: 'motion',
    cues: [
      {
        text: 'RAG-VFS Core mounts repos in memory with zero disk I/O, then routes queries via 256-dimensional vectors.',
        ttsText: 'Rag V F S Core mounts repos in memory with zero disk I O, then routes queries via 256-dimensional vectors.',
      },
      {
        text: 'Micro VFS tools — ls, grep, cat, and stat — inspect exact lines, and a Two-Pass Verification Harness auto-corrects or rejects citations.',
        ttsText: 'Micro V F S tools — l s, grep, cat, and stat — inspect exact lines, and a Two-Pass Verification Harness auto-corrects or rejects citations.',
      },
    ],
  },

  // ================= SECTION 2: DOCKET (PORT 3002) =================
  {
    id: 's4_docket_home',
    section: '02 · Docket (Port 3002)',
    topic: 'Docket: Verified Support Chatbot SaaS',
    kind: 'video',
    cues: [
      {
        text: 'First is Docket on port 3002 — an embeddable AI support chatbot backed by exact line verification.',
      },
    ],
  },
  {
    id: 's5_docket_dashboard',
    section: '02 · Docket (Port 3002)',
    topic: 'Multi-Tenant Groups, Live Stats & VFS Inspector',
    kind: 'video',
    cues: [
      {
        text: 'Teams track live queries, spend, and verified rates across multi-tenant bot groups.',
      },
      {
        text: 'Upload Markdown or PDF docs into groups like Acme Cloud SaaS, and inspect indexed lines directly in memory.',
      },
    ],
  },
  {
    id: 's6_docket_chat',
    section: '02 · Docket (Port 3002)',
    topic: 'Verified Line Citations vs. Honest Refusal',
    subtitlePosition: 'top',
    kind: 'video',
    cues: [
      {
        text: 'Ask about refunds, and Docket verifies the lines and returns a Verified badge with exact policy citations.',
      },
      {
        text: 'Ask about an undocumented free trial, and Docket refuses to guess — escalating to human support.',
      },
    ],
  },
  {
    id: 's7_docket_dev',
    section: '02 · Docket (Port 3002)',
    topic: '1-Line Embed, SDK, REST API & Audit Logs',
    kind: 'video',
    cues: [
      {
        text: 'Embed anywhere via a one-line script tag, React SDK, or REST API, with full query logs, token costs, and billing.',
        ttsText: 'Embed anywhere via a one-line script tag, React S D K, or REST A P I, with full query logs, token costs, and billing.',
      },
    ],
  },

  // ================= SECTION 3: QUORUM (PORT 3001) =================
  {
    id: 's8_quorum_home',
    section: '03 · Quorum (Port 3001)',
    topic: 'Quorum: Autonomous Hackathon Reviewer',
    kind: 'video',
    cues: [
      {
        text: 'Second is Quorum on port 3001 — an autonomous hackathon reviewer that grounds every score in real repository code.',
      },
    ],
  },
  {
    id: 's9_quorum_hackathons',
    section: '03 · Quorum (Port 3001)',
    topic: 'Hackathon Directory, Judges & Repo Submission',
    kind: 'video',
    cues: [
      {
        text: 'Organizers configure five weighted AI judges, and participants submit GitHub repos mounted into isolated VFS sandboxes.',
        ttsText: 'Organizers configure five weighted A I judges, and participants submit GitHub repos mounted into isolated V F S sandboxes.',
      },
    ],
  },
  {
    id: 's10_quorum_scorecard',
    section: '03 · Quorum (Port 3001)',
    topic: 'Live VFS Pipeline & Clickable Line-Proof Scorecards',
    kind: 'video',
    cues: [
      {
        text: 'Scorecards stream code analysis, demo checks, and live site verification — linking every fact-checked claim to verified repo lines.',
      },
    ],
  },
  {
    id: 's11_quorum_arena',
    section: '03 · Quorum (Port 3001)',
    topic: 'Leaderboard, Blind Arena & Organizer Controls',
    kind: 'video',
    cues: [
      {
        text: 'Scores feed a deterministic leaderboard and head-to-head Arena brackets, alongside Organizer rubrics, participant views, and Dodo Payments billing.',
      },
    ],
  },

  // ================= OUTRO =================
  {
    id: 's12_outro',
    section: '04 · Summary',
    topic: 'RAG-VFS Core · Docket · Quorum',
    kind: 'outro',
    cues: [
      {
        text: 'RAG-VFS Core, Docket, and Quorum — fast retrieval, verified proof, and zero hallucinations.',
        ttsText: 'Rag V F S Core, Docket, and Quorum — fast retrieval, verified proof, and zero hallucinations.',
      },
    ],
  },
];
