/**
 * A small in-process fixed-window counter. It is the first line of defence in the app server:
 * it turns away floods and key-guessing before they cost a database call. It is per instance
 * (each server process counts on its own), so the durable limits in Convex remain the ones
 * that enforce quotas.
 */

interface Entry {
  windowStart: number;
  count: number;
}

export interface WindowCheck {
  ok: boolean;
  /** Milliseconds until the window resets (0 when allowed). */
  retryAfterMs: number;
  limit: number;
  windowMs: number;
}

export class FixedWindowLimiter {
  private readonly entries = new Map<string, Entry>();

  constructor(
    readonly limit: number,
    readonly windowMs: number,
    /** Upper bound on tracked keys, so a flood of distinct IPs cannot grow memory without limit. */
    private readonly maxKeys = 20_000
  ) {}

  private entry(key: string, now: number): Entry {
    let e = this.entries.get(key);
    if (e && now - e.windowStart >= this.windowMs) e = undefined;
    if (!e) {
      e = { windowStart: now, count: 0 };
      this.entries.delete(key); // re-insert so Map order tracks recency
      this.entries.set(key, e);
      if (this.entries.size > this.maxKeys) this.prune(now);
    }
    return e;
  }

  private prune(now: number) {
    for (const [key, e] of this.entries) {
      if (now - e.windowStart >= this.windowMs) this.entries.delete(key);
    }
    // Still over: drop the oldest tenth.
    if (this.entries.size > this.maxKeys) {
      let drop = Math.ceil(this.maxKeys / 10);
      for (const key of this.entries.keys()) {
        this.entries.delete(key);
        if (--drop <= 0) break;
      }
    }
  }

  private result(e: Entry, now: number): WindowCheck {
    const blocked = e.count >= this.limit;
    return {
      ok: !blocked,
      retryAfterMs: blocked ? Math.max(0, e.windowStart + this.windowMs - now) : 0,
      limit: this.limit,
      windowMs: this.windowMs,
    };
  }

  /** Counts one event and reports whether it was within the limit. */
  hit(key: string, now = Date.now()): WindowCheck {
    const e = this.entry(key, now);
    const before = this.result(e, now);
    if (before.ok) e.count++;
    return before;
  }

  /** Reports the state without counting. */
  peek(key: string, now = Date.now()): WindowCheck {
    const e = this.entries.get(key);
    if (!e || now - e.windowStart >= this.windowMs) {
      return { ok: true, retryAfterMs: 0, limit: this.limit, windowMs: this.windowMs };
    }
    return this.result(e, now);
  }

  /** Counts an event whether or not the limit is reached (for failures that should add up). */
  record(key: string, now = Date.now()): void {
    this.entry(key, now).count++;
  }
}
