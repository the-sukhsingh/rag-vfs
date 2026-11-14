export interface DocItem {
  id: string;
  title: string;
  category: string;
  description: string;
  badge?: string;
  tag?: string;
}

export interface DocCategory {
  id: string;
  title: string;
  items: DocItem[];
}

export const DOC_CATEGORIES: DocCategory[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    items: [
      {
        id: 'overview',
        title: 'Overview & Architecture',
        category: 'getting-started',
        description: 'Understand the zero-hallucination POSIX VFS in-memory verification engine.',
        badge: 'v2.1',
      },
      {
        id: 'quickstart',
        title: 'Quickstart Guide',
        category: 'getting-started',
        description: 'Mount your first document partition and deploy an embeddable widget in under 3 minutes.',
        badge: 'Popular',
      },
      {
        id: 'architecture',
        title: 'In-Memory VFS Pipeline',
        category: 'getting-started',
        description: 'How raw markdown files are sealed with SHA-256 and verified against live RAM bytes.',
      },
    ],
  },
  {
    id: 'vfs-engine',
    title: 'In-Memory POSIX VFS',
    items: [
      {
        id: 'posix-vfs',
        title: 'Virtual Partition Mounts',
        category: 'vfs-engine',
        description: 'POSIX-compliant in-memory partitions with zero disk I/O bottlenecks and microsecond latency.',
      },
      {
        id: 'caliper-auditing',
        title: 'Caliper Line-Level Auditing',
        category: 'vfs-engine',
        description: 'Exact line-range pinning (e.g. L42-L68) ensuring answers are anchored in verified text spans.',
        badge: 'Core',
      },
      {
        id: 'gemini-vectors',
        title: 'Gemini 768d Embeddings',
        category: 'vfs-engine',
        description: 'High-dimension text-embedding-004 vectors with cosine distance pre-filtering.',
        badge: '768d',
      },
      {
        id: 'deterministic',
        title: 'Deterministic Assertion Engine',
        category: 'vfs-engine',
        description: 'Halts response streaming immediately if cited lines cannot be verified against live partition RAM.',
      },
    ],
  },
  {
    id: 'integrations',
    title: 'Client Integrations',
    items: [
      {
        id: 'widget-embed',
        title: 'Embeddable Script Tag',
        category: 'integrations',
        description: 'Drop a single script tag into any HTML, Webflow, Shopify, or WordPress website.',
        badge: 'No-Code',
      },
      {
        id: 'nextjs',
        title: 'Next.js (App & Pages)',
        category: 'integrations',
        description: 'Next.js 14/15 App Router and Pages Router component integration with Script loading strategy.',
      },
      {
        id: 'react-vite',
        title: 'React & Vite',
        category: 'integrations',
        description: 'Clean hook-based mounting for React 18/19 SPAs and Vite client applications.',
      },
    ],
  },
  {
    id: 'api-reference',
    title: 'REST API Reference',
    items: [
      {
        id: 'api-overview',
        title: 'API Authentication & CORS',
        category: 'api-reference',
        description: 'Bearer token authorization, Origin headers, and domain whitelisting.',
        badge: 'Auth',
      },
      {
        id: 'api-query',
        title: 'POST /api/v1/query',
        category: 'api-reference',
        description: 'Standard third-party query endpoint for web apps, SaaS bots, and backend microservices.',
        badge: 'REST',
      },
      {
        id: 'api-chat',
        title: 'POST /api/chat',
        category: 'api-reference',
        description: 'Streaming conversation endpoint used by the interactive embeddable widget.',
      },
      {
        id: 'api-documents',
        title: 'POST /api/documents',
        category: 'api-reference',
        description: 'Upload and partition raw Markdown or plain text into the POSIX VFS in real-time.',
      },
      {
        id: 'api-keys',
        title: 'GET & POST /api/keys',
        category: 'api-reference',
        description: 'Generate, rotate, and revoke scoped API keys for workspaces and groups.',
      },
    ],
  },
  {
    id: 'security',
    title: 'Security & Guardrails',
    items: [
      {
        id: 'security-cors',
        title: 'Origin Domain Whitelisting',
        category: 'security',
        description: 'Prevent client key theft by restricting execution strictly to approved domains.',
      },
      {
        id: 'security-prompt',
        title: 'Pre-Execution Injection Filter',
        category: 'security',
        description: 'Sub-5ms regex inspection detecting system prompt exfiltration and jailbreak sequences.',
      },
      {
        id: 'security-caliper',
        title: 'Hallucination Fallback Caliper',
        category: 'security',
        description: 'Replaces answers with safety notices if line citations fail assertion tests.',
      },
      {
        id: 'security-balance',
        title: 'Balance & Quota Enforcement',
        category: 'security',
        description: 'Pre-flight check preventing unbounded spend and defending against denial-of-wallet.',
      },
    ],
  },
  {
    id: 'sdks',
    title: 'Client SDKs',
    items: [
      {
        id: 'sdk-js',
        title: 'JavaScript / TypeScript SDK',
        category: 'sdks',
        description: '@docket/client NPM package with full TypeScript typings and automatic retry budgets.',
        badge: 'NPM',
      },
      {
        id: 'sdk-python',
        title: 'Python Client',
        category: 'sdks',
        description: 'Async docket-ai PyPI library for backend pipelines, LangChain, and LlamaIndex agents.',
        badge: 'PyPI',
      },
      {
        id: 'sdk-curl',
        title: 'cURL & Shell HTTP',
        category: 'sdks',
        description: 'Direct shell invocations using standard POSIX cURL and jq for continuous integration.',
      },
    ],
  },
];

export const CODE_SNIPPETS = {
  html: `<!-- Docket Embeddable Widget: Place before closing </body> tag -->
<script 
  src="https://docket.ai/widget.js" 
  data-workspace-id="group_acme"
  data-public-key="pk_live_docket_acme92"
  data-accent-color="#d95a2b"
  data-position="bottom-right"
  async>
</script>`,

  nextjs: `// app/layout.tsx (Next.js 14/15 App Router)
import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}

        {/* Zero-Hallucination Docket Widget */}
        <Script
          src="https://docket.ai/widget.js"
          data-workspace-id="group_acme"
          data-public-key={process.env.NEXT_PUBLIC_DOCKET_KEY}
          data-accent-color="#d95a2b"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}`,

  react: `// src/components/DocketWidget.tsx (React 18/19 & Vite)
import { useEffect } from 'react';

interface DocketWidgetProps {
  groupId?: string;
}

export function DocketWidget({ groupId = 'group_acme' }: DocketWidgetProps) {
  useEffect(() => {
    if (document.getElementById('docket-widget-script')) return;

    const script = document.createElement('script');
    script.id = 'docket-widget-script';
    script.src = 'https://docket.ai/widget.js';
    script.setAttribute('data-workspace-id', groupId);
    script.setAttribute('data-accent-color', '#d95a2b');
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.getElementById('docket-widget-root')?.remove();
    };
  }, [groupId]);

  return null;
}`,

  curl: `# Third-Party REST Query with Caliper Verification
curl -X POST "http://localhost:3001/api/v1/query" \\
  -H "Authorization: Bearer dkt_live_acme_2026" \\
  -H "Origin: https://dashboard.acmecorp.com" \\
  -H "Content-Type: application/json" \\
  -d '{
    "groupId": "group_acme",
    "query": "What is the caliper threshold SLA and refund policy?",
    "persona": "enterprise-support",
    "caliperThreshold": 0.85
  }'`,

  python: `import httpx

client = httpx.Client(
    base_url="https://api.docket.ai",
    headers={
        "Authorization": "Bearer dkt_live_acme_2026",
        "Origin": "https://dashboard.acmecorp.com",
    }
)

response = client.post(
    "/api/v1/query",
    json={
        "groupId": "group_acme",
        "query": "Can we verify exact document lines before replying?",
        "caliperThreshold": 0.85,
    }
)

data = response.json()
print("Answer:", data["reply"])
print("Verified Lines:", data["citations"])
print("Latency:", f"{data['latencyMs']}ms")
print("Byte Seal:", data["metadata"]["vfsSectorHash"])`,
};

export const API_PARAMETERS = [
  {
    name: 'groupId',
    type: 'string',
    required: true,
    description: 'The unique partition ID for the knowledge group (e.g. group_acme).',
  },
  {
    name: 'query',
    type: 'string',
    required: true,
    description: 'The user natural language prompt or customer support question.',
  },
  {
    name: 'persona',
    type: 'string',
    required: false,
    description: 'System persona identifier: "enterprise-support", "concise-technical", or "audit-analyst". Default is "enterprise-support".',
  },
  {
    name: 'caliperThreshold',
    type: 'number',
    required: false,
    description: 'Minimum confidence score (0.0 to 1.0) required to assert a citation. Default is 0.85.',
  },
  {
    name: 'stream',
    type: 'boolean',
    required: false,
    description: 'Whether to stream the response as Server-Sent Events (SSE). Default is false.',
  },
];

export const RESPONSE_EXAMPLE_200 = `{
  "success": true,
  "reply": "Yes. Every generated response is deterministically asserted against the POSIX VFS in memory. If facts cannot be pinned to an audited line range, the assertion halts immediately.",
  "citations": [
    {
      "file": "/mnt/docs/posix_verification.md",
      "startLine": 42,
      "endLine": 68,
      "verified": true,
      "excerpt": "const vfs = await mountPartition(\\"spec-v2\\");\\nreturn vfs.assertLineRange(42, 68, query.hash);"
    }
  ],
  "latencyMs": 44,
  "verified": true,
  "metadata": {
    "model": "gemini-1.5-flash",
    "embeddingModel": "text-embedding-004",
    "vfsSectorHash": "0x8f2d...b4",
    "ramHit": true
  }
}`;

export const RESPONSE_EXAMPLE_401 = `{
  "error": "Unauthorized: Invalid or missing API key. Provide Bearer dkt_live_... in Authorization header."
}`;
