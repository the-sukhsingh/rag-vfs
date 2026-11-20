import { DocketClient, DocketError, MAX_MESSAGE_CHARS, randomId, type ClientOptions } from './client';
import { StreamingMarkdown } from './markdown';
import { STYLES } from './styles';
import type { BotConfig, Citation, DocketMessage, TokenSource } from './types';

export interface WidgetOptions extends Omit<ClientOptions, 'apiKey' | 'sessionId'> {
  /** Publishable key (pk_...). It decides which bot answers. */
  publishableKey: string;
  /** "floating" (launcher button + panel, default) or "inline" inside `container`. */
  mode?: 'floating' | 'inline';
  /** Required for inline mode. Floating mode mounts on document.body. */
  container?: HTMLElement;
  theme?: 'light' | 'dark' | 'auto';
  /** Overrides for the dashboard branding. */
  accentColor?: string;
  position?: 'bottom-right' | 'bottom-left';
  botName?: string;
  subtitle?: string;
  welcomeMessage?: string;
  quickPrompts?: string[];
  /** Open the floating panel on load. */
  open?: boolean;
  /** "local" keeps history in localStorage (default); "none" keeps it in memory only. */
  persist?: 'local' | 'none';
  /** Load history from your own store. Wins over localStorage when it returns messages. */
  onRestore?: () => DocketMessage[] | null | undefined | Promise<DocketMessage[] | null | undefined>;
  /** Called with the full history after each completed reply or reset. */
  onSave?: (messages: DocketMessage[]) => void;
  onReady?: (config: BotConfig) => void;
  onOpen?: () => void;
  onClose?: () => void;
  /** Called once per completed message, user or assistant (including failed replies). */
  onMessage?: (message: DocketMessage) => void;
  onError?: (error: DocketError) => void;
}

export interface DocketWidget {
  open(): void;
  close(): void;
  toggle(): void;
  /** Sends a message as if the visitor typed it. Resolves when the reply has finished. */
  send(text: string): Promise<void>;
  /** Clears the conversation (and stored history) and starts a new session. */
  reset(): void;
  setIdentityToken(token: TokenSource): void;
  destroy(): void;
  readonly isOpen: boolean;
  /** A copy of the conversation, without the welcome message. */
  readonly messages: DocketMessage[];
}

const MAX_STORED = 50;
const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  chat: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  close: ['M18 6 6 18', 'm6 6 12 12'],
  trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
  send: ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'],
};

function icon(name: keyof typeof ICONS, cls?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  for (const d of ICONS[name]) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function contrastText(hex: string): string {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111111' : '#ffffff';
}

function isMessage(m: unknown): m is DocketMessage {
  if (!m || typeof m !== 'object') return false;
  const x = m as DocketMessage;
  return (x.role === 'user' || x.role === 'assistant') && typeof x.content === 'string';
}

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

interface View {
  root: HTMLElement;
  bubble: HTMLElement;
  md?: StreamingMarkdown;
}

export function createWidget(options: WidgetOptions): DocketWidget {
  if (typeof document === 'undefined') throw new DocketError('The widget needs a browser. Use createClient on the server.', 'CONFIG');
  if (!options?.publishableKey) throw new DocketError('publishableKey is required.', 'CONFIG');
  const mode = options.mode ?? 'floating';
  if (mode === 'inline' && !options.container) throw new DocketError('Inline mode needs a `container` element.', 'CONFIG');

  const persist = options.persist ?? 'local';
  const storeKey = `docket:${options.publishableKey}`;
  const store = persist === 'local' ? storage() : null;

  let sessionId = store?.getItem(`${storeKey}:session`) || randomId();
  store?.setItem(`${storeKey}:session`, sessionId);

  let client = new DocketClient({ ...options, apiKey: options.publishableKey, sessionId });

  // ---------------------------------------------------------------- state
  let config: BotConfig | null = null;
  let messages: DocketMessage[] = [];
  let isOpen = false;
  let busy = false;
  let destroyed = false;
  let inFlight: AbortController | null = null;
  let lastFocus: Element | null = null;
  const views = new Map<string, View>();

  // ---------------------------------------------------------------- DOM
  const host = el('div');
  host.setAttribute('data-docket', '');
  const shadow = host.attachShadow({ mode: 'open' });
  const style = el('style');
  style.textContent = STYLES;
  const root = el('div', `root ${mode}`);
  shadow.append(style, root);

  const panelId = `docket-panel-${randomId().slice(0, 8)}`;
  const panel = el('div', 'panel');
  panel.id = panelId;
  panel.setAttribute('role', mode === 'floating' ? 'dialog' : 'region');

  const header = el('div', 'header');
  const titleWrap = el('div');
  titleWrap.style.minWidth = '0';
  const title = el('div', 'title', options.botName || 'Assistant');
  const subtitle = el('div', 'subtitle', options.subtitle ?? 'Answers cite verified documentation');
  titleWrap.append(title, subtitle);
  panel.setAttribute('aria-label', title.textContent || 'Chat');
  const actions = el('div', 'actions');
  const clearBtn = el('button', 'icon-btn');
  clearBtn.type = 'button';
  clearBtn.setAttribute('aria-label', 'Clear conversation');
  clearBtn.title = 'Clear conversation';
  clearBtn.append(icon('trash'));
  actions.append(clearBtn);
  let closeBtn: HTMLButtonElement | null = null;
  if (mode === 'floating') {
    closeBtn = el('button', 'icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close chat');
    closeBtn.append(icon('close'));
    actions.append(closeBtn);
  }
  header.append(titleWrap, actions);

  const log = el('div', 'log');
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');
  log.setAttribute('aria-relevant', 'additions');
  const prompts = el('div', 'prompts');
  const status = el('div', 'sr-only');
  status.setAttribute('aria-live', 'assertive');

  const form = el('form', 'composer');
  const input = el('textarea', 'input');
  input.rows = 1;
  input.maxLength = MAX_MESSAGE_CHARS;
  input.placeholder = 'Ask a question…';
  input.setAttribute('aria-label', 'Message');
  input.disabled = true;
  const sendBtn = el('button', 'send');
  sendBtn.type = 'submit';
  sendBtn.setAttribute('aria-label', 'Send message');
  sendBtn.disabled = true;
  sendBtn.append(icon('send'));
  form.append(input, sendBtn);

  panel.append(header, log, prompts, form, status);

  let launcher: HTMLButtonElement | null = null;
  if (mode === 'floating') {
    launcher = el('button', 'launcher');
    launcher.type = 'button';
    launcher.setAttribute('aria-controls', panelId);
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Open chat');
    launcher.append(icon('chat', 'i-chat'), icon('close', 'i-close'));
    root.append(panel, launcher);
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;
  } else {
    root.append(panel);
  }

  (mode === 'inline' ? options.container! : document.body).append(host);

  // ---------------------------------------------------------------- theme
  let mq: MediaQueryList | null = null;
  const applyTheme = () => {
    const dark = options.theme === 'dark' || (options.theme === 'auto' && !!mq?.matches);
    root.classList.toggle('dark', dark);
  };
  if (options.theme === 'auto' && typeof window.matchMedia === 'function') {
    mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
  }
  applyTheme();

  const applyBranding = () => {
    const accent = [options.accentColor, config?.accentColor].find((c) => c && HEX.test(c)) || '#10b981';
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-fg', contrastText(accent));
    const position = options.position ?? config?.position ?? 'bottom-right';
    root.classList.toggle('left', mode === 'floating' && position === 'bottom-left');
    title.textContent = options.botName || config?.botName || 'Assistant';
    panel.setAttribute('aria-label', title.textContent || 'Chat');
  };
  applyBranding();

  // ---------------------------------------------------------------- rendering
  const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 80;
  const scrollToEnd = (force = false) => {
    if (force || nearBottom()) requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
  };

  function renderSources(view: View, citations: Citation[] | undefined) {
    view.root.querySelector('.sources')?.remove();
    if (!citations?.length) return;
    const seen = new Set<string>();
    const list = el('div', 'sources');
    list.setAttribute('aria-label', 'Sources');
    for (const c of citations) {
      const label = c.startLine === c.endLine ? `${c.file} L${c.startLine}` : `${c.file} L${c.startLine}–${c.endLine}`;
      if (seen.has(label)) continue;
      seen.add(label);
      const chip = el('span', `source${c.verified ? '' : ' unverified'}`, label);
      chip.title = c.verified ? 'Verified against the source document' : 'Could not be verified';
      list.append(chip);
    }
    view.root.append(list);
  }

  function renderError(view: View, msg: DocketMessage, retryText?: string) {
    view.root.classList.add('error');
    view.md = undefined;
    view.bubble.replaceChildren(document.createTextNode(msg.content));
    if (retryText) {
      const retry = el('button', 'retry', 'Retry');
      retry.type = 'button';
      retry.addEventListener('click', () => {
        if (busy) return;
        removeMessage(msg.id);
        void ask(retryText, { retry: true });
      });
      view.bubble.append(el('br'), retry);
    }
  }

  function renderMessage(msg: DocketMessage, opts: { welcome?: boolean } = {}): View {
    const root = el('div', `msg ${msg.role}`);
    const bubble = el('div', 'bubble');
    root.append(bubble);
    const view: View = { root, bubble };
    if (msg.role === 'user') {
      bubble.textContent = msg.content;
    } else if (msg.error) {
      renderError(view, msg);
    } else {
      view.md = new StreamingMarkdown(bubble);
      if (msg.content) view.md.finish(msg.content);
      if (!opts.welcome) renderSources(view, msg.citations);
    }
    log.append(root);
    views.set(msg.id, view);
    return view;
  }

  function removeMessage(id: string) {
    views.get(id)?.root.remove();
    views.delete(id);
    messages = messages.filter((m) => m.id !== id);
  }

  function renderPrompts() {
    const list = options.quickPrompts ?? config?.quickPrompts ?? [];
    const show = !!config && list.length > 0 && !messages.some((m) => m.role === 'user');
    prompts.replaceChildren();
    prompts.hidden = !show;
    if (!show) return;
    for (const p of list) {
      const b = el('button', 'prompt', p);
      b.type = 'button';
      b.addEventListener('click', () => void ask(p));
      prompts.append(b);
    }
  }

  function syncControls() {
    const ready = !!config && !destroyed;
    input.disabled = !ready;
    sendBtn.disabled = !ready || busy || !input.value.trim();
    clearBtn.disabled = !ready || messages.length === 0;
  }

  function renderAll() {
    log.replaceChildren();
    views.clear();
    if (config) {
      const welcome = options.welcomeMessage ?? config.welcomeMessage;
      if (welcome) renderMessage({ id: 'welcome', role: 'assistant', content: welcome, createdAt: 0 }, { welcome: true });
    }
    for (const m of messages) renderMessage(m);
    renderPrompts();
    syncControls();
    scrollToEnd(true);
  }

  // ---------------------------------------------------------------- persistence
  function save() {
    const clean = messages.filter((m) => !m.error).slice(-MAX_STORED);
    try {
      store?.setItem(`${storeKey}:history`, JSON.stringify(clean));
    } catch {
      // Quota or privacy mode: history just isn't kept.
    }
    try {
      options.onSave?.(clean);
    } catch (err) {
      console.error('[docket] onSave threw:', err);
    }
  }

  async function restore(): Promise<DocketMessage[]> {
    if (options.onRestore) {
      try {
        const fromHost = await options.onRestore();
        if (Array.isArray(fromHost) && fromHost.length) return fromHost.filter(isMessage).slice(-MAX_STORED);
      } catch (err) {
        console.error('[docket] onRestore threw:', err);
      }
    }
    try {
      const raw = store?.getItem(`${storeKey}:history`);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) return parsed.filter(isMessage).slice(-MAX_STORED);
    } catch {
      // Corrupt entry: start fresh.
    }
    return [];
  }

  // ---------------------------------------------------------------- chat
  function emit(msg: DocketMessage) {
    try {
      options.onMessage?.(msg);
    } catch (err) {
      console.error('[docket] onMessage threw:', err);
    }
  }

  function friendly(err: DocketError): string {
    if (err.code === 'RATE_LIMITED') {
      return err.retryAfterSeconds
        ? `${err.message.replace(/\s*Please try again.*$/, '')} Please try again in ${err.retryAfterSeconds}s.`
        : err.message;
    }
    if (err.code === 'NETWORK') return 'Could not reach the assistant. Check your connection and try again.';
    return err.message || 'Something went wrong.';
  }

  async function ask(text: string, opts: { retry?: boolean } = {}): Promise<void> {
    const query = text.trim();
    if (!query || busy || destroyed || !config) return;
    busy = true;

    // History is everything before this question; on a retry the question is already in it.
    const history = messages.filter((m) => !m.error).map((m) => ({ role: m.role, content: m.content }));
    if (opts.retry && history.at(-1)?.role === 'user' && history.at(-1)?.content === query) history.pop();

    if (!opts.retry) {
      const userMsg: DocketMessage = { id: randomId(), role: 'user', content: query, createdAt: Date.now() };
      messages.push(userMsg);
      renderMessage(userMsg);
      emit(userMsg);
      input.value = '';
      resizeInput();
    }
    renderPrompts();
    syncControls();
    scrollToEnd(true);

    const typing = el('div', 'typing');
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.append(el('span'), el('span'), el('span'));
    log.append(typing);
    scrollToEnd(true);

    const reply: DocketMessage = { id: randomId(), role: 'assistant', content: '', createdAt: Date.now() };
    let view: View | null = null;
    const controller = new AbortController();
    inFlight = controller;

    try {
      for await (const ev of client.stream(query, { history, signal: controller.signal })) {
        if (ev.type === 'delta') {
          if (!view) {
            typing.remove();
            messages.push(reply);
            view = renderMessage(reply);
          }
          reply.content += ev.text;
          view.md!.append(ev.text);
          scrollToEnd();
        } else if (ev.type === 'done') {
          if (!view) {
            typing.remove();
            messages.push(reply);
            view = renderMessage(reply);
          }
          reply.content = ev.reply;
          reply.verified = ev.verified;
          reply.score = ev.score;
          reply.citations = ev.citations;
          view.md!.finish(ev.reply);
          renderSources(view, ev.citations);
          scrollToEnd();
        }
      }
      if (controller.signal.aborted) return;
      status.textContent = 'Reply received';
      emit(reply);
      save();
    } catch (raw) {
      if (controller.signal.aborted || destroyed) return;
      const err =
        raw instanceof DocketError
          ? raw
          : new DocketError(raw instanceof Error ? raw.message : 'Network error', 'NETWORK');
      typing.remove();
      if (view) removeMessage(reply.id);
      const failed: DocketMessage = {
        id: randomId(),
        role: 'assistant',
        content: friendly(err),
        createdAt: Date.now(),
        error: { code: err.code, message: err.message, retryAfterSeconds: err.retryAfterSeconds },
      };
      messages.push(failed);
      const v = renderMessage(failed);
      renderError(v, failed, query);
      scrollToEnd(true);
      emit(failed);
      try {
        options.onError?.(err);
      } catch (cbErr) {
        console.error('[docket] onError threw:', cbErr);
      }
    } finally {
      typing.remove();
      if (inFlight === controller) inFlight = null;
      busy = false;
      syncControls();
    }
  }

  // ---------------------------------------------------------------- open/close
  function setOpen(next: boolean) {
    if (mode !== 'floating' || destroyed || next === isOpen) return;
    isOpen = next;
    root.classList.toggle('open', isOpen);
    panel.setAttribute('aria-hidden', String(!isOpen));
    panel.inert = !isOpen;
    launcher!.setAttribute('aria-expanded', String(isOpen));
    launcher!.setAttribute('aria-label', isOpen ? 'Close chat' : 'Open chat');
    if (isOpen) {
      lastFocus = document.activeElement;
      requestAnimationFrame(() => (input.disabled ? closeBtn : input)?.focus());
      scrollToEnd(true);
      options.onOpen?.();
    } else {
      if (shadow.activeElement && lastFocus instanceof HTMLElement && lastFocus !== document.body) lastFocus.focus();
      else if (shadow.activeElement) launcher!.focus();
      options.onClose?.();
    }
  }

  function reset() {
    inFlight?.abort();
    messages = [];
    sessionId = randomId();
    store?.setItem(`${storeKey}:session`, sessionId);
    store?.removeItem(`${storeKey}:history`);
    client = new DocketClient({ ...options, apiKey: options.publishableKey, sessionId });
    renderAll();
    save();
  }

  // ---------------------------------------------------------------- events
  function resizeInput() {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  }
  input.addEventListener('input', () => {
    resizeInput();
    syncControls();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      void ask(input.value);
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void ask(input.value);
  });
  clearBtn.addEventListener('click', reset);
  closeBtn?.addEventListener('click', () => setOpen(false));
  launcher?.addEventListener('click', () => setOpen(!isOpen));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  };
  document.addEventListener('keydown', onKey);

  // ---------------------------------------------------------------- boot
  const notice = el('div', 'notice', 'Loading…');
  log.append(notice);

  void (async () => {
    try {
      const [cfg, restored] = await Promise.all([client.getConfig(), restore()]);
      if (destroyed) return;
      config = cfg;
      messages = restored;
      applyBranding();
      renderAll();
      try {
        options.onReady?.(cfg);
      } catch (err) {
        console.error('[docket] onReady threw:', err);
      }
    } catch (raw) {
      if (destroyed) return;
      const err = raw instanceof DocketError ? raw : new DocketError('Could not reach the chat service.', 'NETWORK');
      notice.textContent =
        err.status === 401 ? 'This chat is not available on this site.' : 'Could not reach the chat service. Please try again later.';
      console.error(`[docket] ${err.message}`);
      options.onError?.(err);
    }
  })();

  if (options.open) setOpen(true);

  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!isOpen),
    send: (text: string) => ask(text),
    reset,
    setIdentityToken(token: TokenSource) {
      options = { ...options, identityToken: token };
      client.setIdentityToken(token);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      inFlight?.abort();
      mq?.removeEventListener('change', applyTheme);
      document.removeEventListener('keydown', onKey);
      host.remove();
    },
    get isOpen() {
      return isOpen;
    },
    get messages() {
      return messages.map((m) => ({ ...m }));
    },
  };
}
