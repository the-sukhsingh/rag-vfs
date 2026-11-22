import { Link } from '@tanstack/react-router';
import { CodeBlock } from '../code-block';
import { Callout, Code, DocTable, H2, P, PageHeader, useHost } from '../docs-ui';
import { docSearch, type DocHeading } from '../docs-nav';
import { AgentPrompt } from '../agent-prompt';
import { apiPrompt } from '../agent-prompts';

export const headings: DocHeading[] = [
  { id: 'endpoint', title: 'Endpoint' },
  { id: 'authentication', title: 'Authentication' },
  { id: 'request', title: 'Request' },
  { id: 'response', title: 'Response' },
  { id: 'rate-limits', title: 'Rate limits' },
  { id: 'errors', title: 'Errors' },
  { id: 'health', title: 'Health check' },
];

const RESPONSE = `{
  "success": true,
  "query": "What is the refund policy?",
  "reply": "Pro plans can be refunded within 30 days of purchase.",
  "verified": true,
  "verificationScore": 100,
  "citations": [
    {
      "file": "billing/refunds.md",
      "startLine": 12,
      "endLine": 14,
      "verified": true
    }
  ],
  "latencyMs": 1180,
  "meta": {
    "groupId": "js74eds1zfddpvp9nr4mnmf1zd8j93d9",
    "keyType": "secret",
    "costUSD": 0.0008,
    "remainingBalanceUSD": 24.99,
    "blockedByGuardrail": false
  }
}`;

const RATE_LIMITED = `HTTP/1.1 429 Too Many Requests
Retry-After: 2
RateLimit-Limit: 30
RateLimit-Remaining: 0
RateLimit-Reset: 2
RateLimit-Policy: 30;w=60

{
  "success": false,
  "error": "Too many requests from your network. Please try again in 2 seconds.",
  "code": "RATE_LIMITED",
  "scope": "ip_key",
  "retryAfterSeconds": 2
}`;

const ERROR = `{
  "success": false,
  "error": "Invalid API key or workspace token",
  "code": "UNAUTHORIZED"
}`;

export function RestApiPage() {
  const host = useHost();

  return (
    <>
      <PageHeader
        title="REST API"
        lead="One endpoint. Send a question, get back a verified answer and the lines it came from."
      />

      <AgentPrompt prompt={apiPrompt(host)} />

      <H2 id="endpoint">Endpoint</H2>
      <div className="mt-3">
        <CodeBlock language="bash" code={`POST ${host}/api/v1/query`} />
      </div>
      <P>
        Each request is independent: the endpoint does not remember earlier questions, and answers are returned in one
        piece, not streamed.
      </P>

      <H2 id="authentication">Authentication</H2>
      <P>
        Send your key in the <Code>Authorization</Code> header. Use a secret key (<Code>sk_live_…</Code>) from your server
        and never ship it to a browser. See{' '}
        <Link to="/docs" search={docSearch('api-keys')} className="underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-900">
          API keys
        </Link>
        .
      </P>
      <div className="mt-3">
        <CodeBlock language="bash" code="Authorization: Bearer sk_live_YOUR_SECRET_KEY" />
      </div>
      <P>
        The <Code>X-API-Key</Code> header, or an <Code>apiKey</Code> field in the body, is accepted as well.
      </P>

      <H2 id="request">Request</H2>
      <P>
        Send a JSON body with a <Code>Content-Type: application/json</Code> header.
      </P>
      <DocTable
        head={['Field', 'Type', 'Description']}
        rows={[
          [<Code>query</Code>, 'string', 'Required. The question to answer. You can also send it as message.'],
          [<Code>apiKey</Code>, 'string', 'Optional. Your key, if you cannot set a header.'],
        ]}
      />
      <div className="mt-4">
        <CodeBlock
          language="bash"
          code={`curl ${host}/api/v1/query \\
  -H "Authorization: Bearer $DOCKET_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "query": "What is the refund policy?" }'`}
        />
      </div>

      <H2 id="response">Response</H2>
      <P>
        A successful call returns <Code>200</Code>.
      </P>
      <div className="mt-3">
        <CodeBlock language="json" code={RESPONSE} />
      </div>
      <DocTable
        head={['Field', 'Description']}
        rows={[
          [<Code>reply</Code>, 'The answer to show your user. When it could not be verified this is your fallback message.'],
          [<Code>verified</Code>, 'True when the answer passed verification.'],
          [<Code>verificationScore</Code>, 'Score from 0 to 100. An answer is verified when it reaches the group’s threshold.'],
          [<Code>citations</Code>, 'Where the answer comes from: file, startLine, endLine, and whether that citation checked out.'],
          [<Code>latencyMs</Code>, 'Time taken to produce the answer, in milliseconds.'],
          [<Code>meta.costUSD</Code>, 'Credits charged for this request.'],
          [<Code>meta.remainingBalanceUSD</Code>, 'Credits left after this request.'],
          [<Code>meta.blockedByGuardrail</Code>, 'True when the question was refused before any answer was written.'],
        ]}
      />
      <Callout title="When credits run out">
        With a zero balance the call still returns <Code>200</Code>, with <Code>verified</Code> set to false and a{' '}
        <Code>reply</Code> that says answers are paused. Top up in Studio to resume.
      </Callout>

      <H2 id="rate-limits">Rate limits</H2>
      <P>
        Requests are limited per key, per caller IP address and per day, so one caller cannot use up a key and a
        leaked key can only be used at a bounded rate. Bursts are allowed: the numbers below are the sustained rate,
        and the burst is how many requests can be made back to back.
      </P>
      <DocTable
        head={['Limit', 'Publishable key', 'Secret key']}
        rows={[
          ['Per IP address, on one key', '30 per minute, burst 10', '240 per minute, burst 60'],
          ['Per IP address, across all keys', '60 per minute, burst 20', 'No limit'],
          ['Per key, all callers together', '120 per minute, burst 40', '600 per minute, burst 150'],
          ['Per key, per day', '5,000', '50,000'],
        ]}
      />
      <P>
        When a limit is reached the API answers <Code>429</Code> and tells you when to try again. Wait that long, then
        retry, and add some jitter if many workers share a key. Repeating the request at once only keeps it refused.
      </P>
      <div className="mt-3">
        <CodeBlock language="bash" code={RATE_LIMITED} />
      </div>
      <DocTable
        head={['Header', 'Meaning']}
        rows={[
          [<Code>Retry-After</Code>, 'Seconds to wait before the next request.'],
          [<Code>RateLimit-Limit</Code>, 'Requests allowed per window by the limit that was reached.'],
          [<Code>RateLimit-Remaining</Code>, 'Always 0 on a 429.'],
          [<Code>RateLimit-Reset</Code>, 'Seconds until the limit resets.'],
        ]}
      />
      <Callout title="Too many invalid keys">
        An address that sends ten invalid or unauthorized keys in ten minutes is refused for the rest of that period,
        with <Code>scope</Code> set to <Code>auth</Code>, even if its next request is valid.
      </Callout>

      <H2 id="errors">Errors</H2>
      <P>
        Errors return <Code>success: false</Code> and a readable <Code>error</Code> message.
      </P>
      <DocTable
        head={['Status', 'Meaning']}
        rows={[
          [<Code>400</Code>, 'The body has no query.'],
          [<Code>401</Code>, 'The key is invalid, deactivated, or not allowed from this origin. The body also carries code UNAUTHORIZED.'],
          [<Code>429</Code>, 'A rate limit was reached. Wait for Retry-After seconds. The body carries code RATE_LIMITED.'],
          [<Code>500</Code>, 'Something went wrong on our side. Retry after a moment.'],
        ]}
      />
      <div className="mt-4">
        <CodeBlock language="json" code={ERROR} />
      </div>

      <H2 id="health">Health check</H2>
      <P>
        <Code>GET /api/v1/query</Code> needs no key and returns the service status, which makes it a convenient check
        that your host is reachable.
      </P>
    </>
  );
}
