import { createElement, useEffect, useMemo, useRef, type CSSProperties, type MutableRefObject } from 'react';
import { createClient, type ClientOptions, type DocketClient } from './client';
import { createWidget, type DocketWidget, type WidgetOptions } from './widget';

export type DocketChatProps = Omit<WidgetOptions, 'container'> & {
  /** Receives the widget controller (open, close, send, reset...). */
  widgetRef?: MutableRefObject<DocketWidget | null>;
  /** Inline mode only: styles for the wrapper element. Give it a height. */
  className?: string;
  style?: CSSProperties;
};

const CALLBACKS = ['onRestore', 'onSave', 'onReady', 'onOpen', 'onClose', 'onMessage', 'onError'] as const;

/**
 * The Docket widget as a React component. Floating mode renders nothing in place (the widget
 * mounts on document.body); inline mode renders a div and fills it.
 *
 * The widget is created once per key/apiBase/mode/theme/persist. Other props and callbacks are
 * read live, so passing new arrow functions on every render does not rebuild it.
 */
export function DocketChat(props: DocketChatProps) {
  const { widgetRef, className, style, ...options } = props;
  const container = useRef<HTMLDivElement | null>(null);
  const latest = useRef(options);
  latest.current = options;

  const mode = options.mode ?? 'floating';

  useEffect(() => {
    const live = { ...latest.current } as WidgetOptions;
    for (const name of CALLBACKS) {
      (live as unknown as Record<string, unknown>)[name] = (...args: unknown[]) =>
        (latest.current[name] as ((...a: unknown[]) => unknown) | undefined)?.(...args);
    }
    const widget = createWidget({ ...live, mode, container: container.current ?? undefined });
    if (widgetRef) widgetRef.current = widget;
    return () => {
      widget.destroy();
      if (widgetRef) widgetRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.publishableKey, options.apiBase, mode, options.theme, options.persist]);

  // Token changes (e.g. after login) apply without a rebuild.
  useEffect(() => {
    widgetRef?.current?.setIdentityToken(options.identityToken);
  }, [options.identityToken, widgetRef]);

  return mode === 'inline' ? createElement('div', { ref: container, className, style }) : null;
}

/** A headless client for building your own UI. Recreated only when key, base or session change. */
export function useDocketClient(options: ClientOptions): DocketClient {
  return useMemo(
    () => createClient(options),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [options.apiKey, options.apiBase, options.sessionId]
  );
}

export type { DocketWidget, WidgetOptions } from './widget';
