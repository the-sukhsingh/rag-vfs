export function SecurityGuideSection() {
  return (
    <div className="space-y-6 pt-6 border-t border-border">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-foreground">
          Security & Guardrails Architecture
        </h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          How RAG-VFS prevents unauthorized token abuse and protects your brand reputation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-2">
          <h3 className="text-xs font-semibold text-foreground">
            Domain Origin Whitelisting
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Publishable client keys (<code className="text-foreground font-mono">pk_live_...</code>) validate the HTTP <code className="text-foreground font-mono">Origin</code> header against your configured whitelist. If someone copies your widget script into an unapproved domain, requests are instantly rejected with an unauthorized status.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-2">
          <h3 className="text-xs font-semibold text-foreground">
            Pre-Execution Injection Filtering
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Every user query passes through an ultra-fast (<code className="text-foreground font-mono">&lt; 5ms</code>) regex filter that detects system prompt extraction attempts, jailbreaks, and banned tokens before hitting the LLM reasoning pipeline.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-2">
          <h3 className="text-xs font-semibold text-foreground">
            Citation Proof Verification
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            LLMs cannot fabricate citations. The response parser checks every citation reference <code className="text-foreground font-mono">[doc.md:L1-5]</code> against live lines mounted in the VFS sandbox. If line content doesn’t match, the answer is replaced with your custom fallback message.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-muted/20 border border-border space-y-2">
          <h3 className="text-xs font-semibold text-foreground">
            Balance Pre-Flight Checks
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Every incoming query checks user USD credits before initiating vector searches or model inference, preventing overdrafts and unexpected bills.
          </p>
        </div>
      </div>
    </div>
  );
}

