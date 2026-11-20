/** Widget styles, scoped by the shadow root so the host page can't break them (or be broken). */
export const STYLES = `
:host{all:initial}
*,*::before,*::after{box-sizing:border-box}
.root{--accent:#10b981;--accent-fg:#fff;--bg:#fff;--fg:#18181b;--muted:#f4f4f5;--muted-fg:#71717a;--border:#e4e4e7;--danger:#dc2626;
  font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:var(--fg);-webkit-font-smoothing:antialiased}
.root.dark{--bg:#18181b;--fg:#f4f4f5;--muted:#27272a;--muted-fg:#a1a1aa;--border:#3f3f46;--danger:#f87171}
.floating{position:fixed;bottom:20px;right:20px;z-index:2147483000}
.floating.left{right:auto;left:20px}
.launcher{width:56px;height:56px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--accent);color:var(--accent-fg);
  display:grid;place-items:center;box-shadow:0 10px 25px -5px rgba(0,0,0,.3);transition:transform .2s cubic-bezier(.16,1,.3,1)}
.launcher:hover{transform:scale(1.06)}
.launcher:active{transform:scale(.96)}
.launcher svg{width:26px;height:26px;grid-area:1/1;transition:opacity .15s ease,transform .2s ease}
.launcher .i-close{opacity:0;transform:rotate(-90deg)}
.open .launcher .i-chat{opacity:0;transform:rotate(90deg)}
.open .launcher .i-close{opacity:1;transform:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.panel{display:flex;flex-direction:column;background:var(--bg);color:var(--fg);border:1px solid var(--border);overflow:hidden}
.floating .panel{position:absolute;bottom:72px;right:0;width:380px;height:600px;max-width:calc(100vw - 40px);max-height:calc(100vh - 110px);
  border-radius:16px;box-shadow:0 25px 50px -12px rgba(0,0,0,.4);opacity:0;transform:translateY(8px) scale(.98);transform-origin:bottom right;
  visibility:hidden;pointer-events:none;transition:opacity .18s ease,transform .2s cubic-bezier(.16,1,.3,1),visibility 0s linear .2s}
.floating.left .panel{right:auto;left:0;transform-origin:bottom left}
.floating.open .panel{opacity:1;transform:none;visibility:visible;pointer-events:auto;transition:opacity .18s ease,transform .2s cubic-bezier(.16,1,.3,1),visibility 0s}
.inline{height:100%}
.inline .panel{height:100%;border-radius:12px}
@media (max-width:480px){.floating .panel{position:fixed;inset:0;width:100vw;height:100%;max-width:none;max-height:none;border:0;border-radius:0}.floating.open .launcher{display:none}}
.header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;background:var(--accent);color:var(--accent-fg);flex-shrink:0}
.title{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.subtitle{font-size:11px;opacity:.85}
.actions{display:flex;gap:2px;flex-shrink:0}
.icon-btn{width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer;display:grid;place-items:center}
.icon-btn:hover{background:rgba(0,0,0,.12)}
.icon-btn:disabled{opacity:.4;cursor:default;background:transparent}
.icon-btn svg{width:16px;height:16px}
.log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}
.msg{display:flex;flex-direction:column;max-width:88%}
.msg.user{align-self:flex-end;align-items:flex-end}
.msg.assistant{align-self:flex-start}
.bubble{padding:8px 12px;border-radius:16px;overflow-wrap:anywhere}
.user .bubble{background:var(--accent);color:var(--accent-fg);border-bottom-right-radius:4px;white-space:pre-wrap}
.assistant .bubble{background:var(--muted);border-bottom-left-radius:4px}
.msg.error .bubble{background:transparent;border:1px solid var(--danger)}
.retry{margin-top:6px;border:0;background:none;padding:0;color:inherit;font:inherit;font-size:12px;font-weight:600;text-decoration:underline;cursor:pointer}
.md-block>:first-child{margin-top:0}
.md-block>:last-child{margin-bottom:0}
.md-block+.md-block{margin-top:8px}
.bubble p{margin:0}
.bubble p+p,.bubble p+ul,.bubble p+ol,.bubble ul+p,.bubble ol+p{margin-top:8px}
.bubble h3,.bubble h4,.bubble h5,.bubble h6{margin:4px 0;font-size:14px;font-weight:600}
.bubble ul,.bubble ol{margin:0;padding-left:20px}
.bubble li+li{margin-top:2px}
.bubble a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.bubble code{font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:rgba(127,127,127,.18);padding:1px 4px;border-radius:4px}
.bubble pre{margin:0;padding:10px;border-radius:8px;background:rgba(127,127,127,.15);overflow-x:auto}
.bubble pre code{background:none;padding:0;white-space:pre}
.bubble blockquote{margin:0;padding-left:10px;border-left:3px solid var(--border);color:var(--muted-fg)}
.bubble hr{border:0;border-top:1px solid var(--border);margin:8px 0}
.sources{margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;font-size:11px;color:var(--muted-fg)}
.source{border:1px solid var(--border);border-radius:999px;padding:1px 8px;white-space:nowrap}
.source.unverified{border-style:dashed}
.typing{display:flex;gap:4px;padding:12px;border-radius:16px;border-bottom-left-radius:4px;background:var(--muted);width:fit-content}
.typing span{width:6px;height:6px;border-radius:50%;background:var(--muted-fg);animation:bounce 1s infinite ease-in-out}
.typing span:nth-child(2){animation-delay:.15s}.typing span:nth-child(3){animation-delay:.3s}
@keyframes bounce{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-4px);opacity:1}}
.prompts{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}
.prompt{border:1px solid var(--border);background:var(--bg);color:var(--fg);border-radius:999px;padding:4px 10px;font:inherit;font-size:12px;cursor:pointer;text-align:left}
.prompt:hover{background:var(--muted)}
.composer{display:flex;align-items:flex-end;gap:8px;padding:10px 12px;border-top:1px solid var(--border);flex-shrink:0}
.input{flex:1;resize:none;max-height:120px;border:1px solid var(--border);border-radius:10px;background:var(--bg);color:var(--fg);padding:8px 10px;font:inherit;line-height:1.4;outline:none}
.input:focus{border-color:var(--accent)}
.send{width:36px;height:36px;flex-shrink:0;border:0;border-radius:10px;background:var(--accent);color:var(--accent-fg);cursor:pointer;display:grid;place-items:center}
.send:disabled{opacity:.4;cursor:default}
.send svg{width:16px;height:16px}
.notice{padding:24px;text-align:center;color:var(--muted-fg);margin:auto}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;
