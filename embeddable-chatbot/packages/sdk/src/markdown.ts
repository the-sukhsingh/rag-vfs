/**
 * A small, safe markdown renderer with incremental updates for streamed replies.
 *
 * Safety: everything is built with createElement and textContent. No HTML in the source is ever
 * interpreted, and links are limited to http(s) and mailto.
 *
 * Streaming: the text is cut into blocks at blank lines outside code fences. A block followed by
 * a blank line can no longer change, so it is rendered once and left alone. Only the last block
 * is re-rendered as text arrives. The final render goes through the same block-by-block path, so
 * a streamed reply and a reply rendered in one go produce the same DOM.
 *
 * Supported: paragraphs, headings, bullet and numbered lists, blockquotes, fenced code, rules,
 * inline code, bold, italic, strikethrough and links.
 */

const FENCE = /^\s{0,3}(```|~~~)/;

/** Blocks separated by blank lines outside fences. The last block may still be growing. */
export function splitBlocks(text: string): string[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: string[] = [];
  let current: string[] = [];
  let fence: string | null = null;

  for (const line of lines) {
    const f = FENCE.exec(line);
    if (fence) {
      current.push(line);
      if (f && f[1] === fence) fence = null;
      continue;
    }
    if (f) {
      fence = f[1];
      current.push(line);
      continue;
    }
    if (line.trim() === '') {
      if (current.length) blocks.push(current.join('\n'));
      current = [];
      continue;
    }
    current.push(line);
  }
  if (current.length) blocks.push(current.join('\n'));
  return blocks;
}

/** How many leading blocks of `text` are final (a blank line follows them, outside a fence). */
function stableBlockCount(text: string, blocks: string[]): number {
  if (blocks.length === 0) return 0;
  // If the text ends with a blank line outside a fence, every block is closed.
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  let fence: string | null = null;
  for (const line of lines) {
    const f = FENCE.exec(line);
    if (fence) {
      if (f && f[1] === fence) fence = null;
    } else if (f) fence = f[1];
  }
  const endsClosed = !fence && /\n[ \t]*\n[ \t]*$/.test(text);
  return endsClosed ? blocks.length : blocks.length - 1;
}

// ---------------------------------------------------------------------------
// Inline
// ---------------------------------------------------------------------------

function safeHref(url: string): string | null {
  const trimmed = url.trim();
  try {
    const u = new URL(trimmed);
    return u.protocol === 'http:' || u.protocol === 'https:' || u.protocol === 'mailto:' ? u.href : null;
  } catch {
    return null;
  }
}

const INLINE =
  /(`+)([\s\S]*?[^`])\1(?!`)|\*\*([\s\S]+?)\*\*|__([\s\S]+?)__|~~([\s\S]+?)~~|\*([^*\s][^*]*?)\*|(?<![\p{L}\p{N}_])_([^_\s][^_]*?)_(?![\p{L}\p{N}_])|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/u;

export function renderInline(text: string, doc: Document = document): DocumentFragment {
  const frag = doc.createDocumentFragment();
  let rest = text;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) {
      frag.append(doc.createTextNode(rest));
      break;
    }
    if (m.index > 0) frag.append(doc.createTextNode(rest.slice(0, m.index)));
    const [whole, , code, bold1, bold2, strike, em1, em2, linkText, linkUrl, bareUrl] = m;
    let el: HTMLElement | null = null;
    if (code !== undefined) {
      el = doc.createElement('code');
      el.textContent = code.replace(/^ (.*) $/, '$1');
    } else if (bold1 !== undefined || bold2 !== undefined) {
      el = doc.createElement('strong');
      el.append(renderInline(bold1 ?? bold2, doc));
    } else if (strike !== undefined) {
      el = doc.createElement('del');
      el.append(renderInline(strike, doc));
    } else if (em1 !== undefined || em2 !== undefined) {
      el = doc.createElement('em');
      el.append(renderInline(em1 ?? em2, doc));
    } else if (linkText !== undefined || bareUrl !== undefined) {
      const href = safeHref(linkUrl ?? bareUrl);
      if (href) {
        const a = doc.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer nofollow';
        a.append(linkText !== undefined ? renderInline(linkText, doc) : doc.createTextNode(bareUrl));
        el = a;
      }
    }
    if (el) frag.append(el);
    else frag.append(doc.createTextNode(whole));
    rest = rest.slice(m.index + whole.length);
  }
  return frag;
}

// ---------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------

const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const BULLET = /^\s{0,3}[-*+]\s+(.*)$/;
const ORDERED = /^\s{0,3}(\d{1,9})[.)]\s+(.*)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;

/** Renders one block (no blank lines inside, except within a fence). */
export function renderBlock(block: string, doc: Document = document): DocumentFragment {
  const frag = doc.createDocumentFragment();
  const lines = block.split('\n');
  let i = 0;

  const paragraph: string[] = [];
  const flushParagraph = () => {
    if (!paragraph.length) return;
    const p = doc.createElement('p');
    paragraph.forEach((line, idx) => {
      if (idx > 0) p.append(doc.createElement('br'));
      p.append(renderInline(line.trim(), doc));
    });
    frag.append(p);
    paragraph.length = 0;
  };

  while (i < lines.length) {
    const line = lines[i];

    const fence = FENCE.exec(line);
    if (fence) {
      flushParagraph();
      const lang = line.trim().slice(3).trim().split(/\s+/)[0];
      const body: string[] = [];
      i++;
      while (i < lines.length && !(FENCE.exec(lines[i])?.[1] === fence[1])) body.push(lines[i++]);
      i++; // closing fence (or past the end while streaming)
      const pre = doc.createElement('pre');
      const code = doc.createElement('code');
      if (lang && /^[\w+-]{1,20}$/.test(lang)) code.className = `language-${lang}`;
      code.textContent = body.join('\n');
      pre.append(code);
      frag.append(pre);
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      flushParagraph();
      // h1/h2 are too loud inside a chat bubble; everything maps to h3-h6.
      const level = Math.min(6, Math.max(3, heading[1].length + 2));
      const h = doc.createElement(`h${level}`);
      h.append(renderInline(heading[2], doc));
      frag.append(h);
      i++;
      continue;
    }

    if (RULE.test(line)) {
      flushParagraph();
      frag.append(doc.createElement('hr'));
      i++;
      continue;
    }

    if (BULLET.test(line) || ORDERED.test(line)) {
      flushParagraph();
      const ordered = !BULLET.test(line);
      const list = doc.createElement(ordered ? 'ol' : 'ul');
      if (ordered) {
        const start = Number(ORDERED.exec(line)![1]);
        if (start !== 1) list.setAttribute('start', String(start));
      }
      let item: HTMLLIElement | null = null;
      while (i < lines.length) {
        const m = ordered ? ORDERED.exec(lines[i]) : BULLET.exec(lines[i]);
        if (m) {
          item = doc.createElement('li');
          item.append(renderInline((ordered ? m[2] : m[1]).trim(), doc));
          list.append(item);
          i++;
        } else if (item && /^\s{2,}\S/.test(lines[i]) && !BULLET.test(lines[i]) && !ORDERED.test(lines[i])) {
          // Continuation line of the current item.
          item.append(doc.createTextNode(' '), renderInline(lines[i].trim(), doc));
          i++;
        } else break;
      }
      frag.append(list);
      continue;
    }

    if (QUOTE.test(line)) {
      flushParagraph();
      const quoted: string[] = [];
      while (i < lines.length && QUOTE.test(lines[i])) quoted.push(QUOTE.exec(lines[i++])![1]);
      const bq = doc.createElement('blockquote');
      bq.append(renderBlock(quoted.join('\n'), doc));
      frag.append(bq);
      continue;
    }

    paragraph.push(line);
    i++;
  }
  flushParagraph();
  return frag;
}

/** Renders a whole markdown string. */
export function renderMarkdown(text: string, doc: Document = document): DocumentFragment {
  const frag = doc.createDocumentFragment();
  for (const block of splitBlocks(text)) frag.append(renderBlock(block, doc));
  return frag;
}

/**
 * Renders markdown into `container` as text streams in. Finished blocks are rendered once; only
 * the last, still-growing block is replaced on each update.
 */
export class StreamingMarkdown {
  private text = '';
  /** One wrapper per block, in order. */
  private readonly nodes: HTMLElement[] = [];
  private stable = 0;

  constructor(private readonly container: HTMLElement) {}

  get value(): string {
    return this.text;
  }

  append(delta: string): void {
    if (delta) this.update(this.text + delta, false);
  }

  /** Replaces the text. When `final`, every block is treated as finished. */
  update(text: string, final: boolean): void {
    // A rewrite that doesn't extend the current text: start over.
    if (!text.startsWith(this.text)) this.reset();
    this.text = text;

    const blocks = splitBlocks(text);
    const stable = final ? blocks.length : stableBlockCount(text, blocks);
    const doc = this.container.ownerDocument;

    for (let b = this.stable; b < blocks.length; b++) {
      let node = this.nodes[b];
      if (!node) {
        node = doc.createElement('div');
        node.className = 'md-block';
        this.nodes[b] = node;
        this.container.append(node);
      }
      node.replaceChildren(renderBlock(blocks[b], doc));
    }
    // Blocks that disappeared (can only happen on a rewrite, handled above) are dropped.
    while (this.nodes.length > blocks.length) this.nodes.pop()!.remove();
    this.stable = stable;
  }

  finish(text: string = this.text): void {
    this.update(text, true);
  }

  reset(): void {
    this.text = '';
    this.stable = 0;
    this.nodes.length = 0;
    this.container.replaceChildren();
  }
}
