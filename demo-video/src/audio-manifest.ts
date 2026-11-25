export const AUDIO_MANIFEST = {
  "s1_intro": {
    "audioDuration": 11.221,
    "cues": [
      {
        "start": 0,
        "end": 11.221,
        "text": "Meet RAG-VFS Core — a hybrid retrieval engine powering two live apps: Docket on 3002, and Quorum on 3001."
      }
    ]
  },
  "s2_problem": {
    "audioDuration": 9.735,
    "cues": [
      {
        "start": 0,
        "end": 4.513,
        "text": "Pure vector RAG loses directory structure and hallucinates line citations."
      },
      {
        "start": 4.653,
        "end": 9.735,
        "text": "Pure Virtual File Systems burn massive tokens scanning thousands of files sequentially."
      }
    ]
  },
  "s3_architecture": {
    "audioDuration": 22.18,
    "cues": [
      {
        "start": 0,
        "end": 11.266,
        "text": "RAG-VFS Core mounts repos in memory with zero disk I/O, then routes queries via 256-dimensional vectors."
      },
      {
        "start": 11.406,
        "end": 22.18,
        "text": "Micro VFS tools — ls, grep, cat, and stat — inspect exact lines, and a Two-Pass Verification Harness auto-corrects or rejects citations."
      }
    ]
  },
  "s4_docket_home": {
    "audioDuration": 7.459,
    "cues": [
      {
        "start": 0,
        "end": 7.459,
        "text": "First is Docket on port 3002 — an embeddable AI support chatbot backed by exact line verification."
      }
    ]
  },
  "s5_docket_dashboard": {
    "audioDuration": 13.932,
    "cues": [
      {
        "start": 0,
        "end": 6.26,
        "text": "Teams track live queries, spend, and verified rates across multi-tenant bot groups."
      },
      {
        "start": 6.4,
        "end": 13.932,
        "text": "Upload Markdown or PDF docs into groups like Acme Cloud SaaS, and inspect indexed lines directly in memory."
      }
    ]
  },
  "s6_docket_chat": {
    "audioDuration": 13.214,
    "cues": [
      {
        "start": 0,
        "end": 6.539,
        "text": "Ask about refunds, and Docket verifies the lines and returns a Verified badge with exact policy citations."
      },
      {
        "start": 6.679,
        "end": 13.214,
        "text": "Ask about an undocumented free trial, and Docket refuses to guess — escalating to human support."
      }
    ]
  },
  "s7_docket_dev": {
    "audioDuration": 10.114,
    "cues": [
      {
        "start": 0,
        "end": 10.114,
        "text": "Embed anywhere via a one-line script tag, React SDK, or REST API, with full query logs, token costs, and billing."
      }
    ]
  },
  "s8_quorum_home": {
    "audioDuration": 8.757,
    "cues": [
      {
        "start": 0,
        "end": 8.757,
        "text": "Second is Quorum on port 3001 — an autonomous hackathon reviewer that grounds every score in real repository code."
      }
    ]
  },
  "s9_quorum_hackathons": {
    "audioDuration": 8.082,
    "cues": [
      {
        "start": 0,
        "end": 8.082,
        "text": "Organizers configure five weighted AI judges, and participants submit GitHub repos mounted into isolated VFS sandboxes."
      }
    ]
  },
  "s10_quorum_scorecard": {
    "audioDuration": 7.858,
    "cues": [
      {
        "start": 0,
        "end": 7.858,
        "text": "Scorecards stream code analysis, demo checks, and live site verification — linking every fact-checked claim to verified repo lines."
      }
    ]
  },
  "s11_quorum_arena": {
    "audioDuration": 9.007,
    "cues": [
      {
        "start": 0,
        "end": 9.007,
        "text": "Scores feed a deterministic leaderboard and head-to-head Arena brackets, alongside Organizer rubrics, participant views, and Dodo Payments billing."
      }
    ]
  },
  "s12_outro": {
    "audioDuration": 8.49,
    "cues": [
      {
        "start": 0,
        "end": 8.49,
        "text": "RAG-VFS Core, Docket, and Quorum — fast retrieval, verified proof, and zero hallucinations."
      }
    ]
  }
} as const;
