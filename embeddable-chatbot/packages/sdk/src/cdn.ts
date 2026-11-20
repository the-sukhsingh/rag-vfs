/**
 * CDN build. Exposes `window.Docket` and, when the script tag carries `data-key`, mounts the
 * widget by itself:
 *
 *   <script src="https://YOUR_DOCKET_HOST/docket-sdk.js" data-key="pk_live_..." async></script>
 *
 * Optional attributes: data-api-base (defaults to the script's origin), data-theme, data-position,
 * data-accent-color, data-open="true". For anything more (callbacks, identity tokens, inline
 * mode), leave out data-key and call `Docket.init({...})` yourself; it returns the controller.
 */
import { createClient, createWidget, DocketClient, DocketError, renderMarkdown, type WidgetOptions, type DocketWidget } from './index';

const script = document.currentScript as HTMLScriptElement | null;
const scriptOrigin = (() => {
  try {
    return script?.src ? new URL(script.src, location.href).origin : location.origin;
  } catch {
    return location.origin;
  }
})();

let instance: DocketWidget | null = null;

function init(options: Omit<WidgetOptions, 'apiBase'> & { apiBase?: string }): DocketWidget {
  instance?.destroy();
  instance = createWidget({ ...options, apiBase: options.apiBase || scriptOrigin });
  return instance;
}

const Docket = {
  init,
  createClient: (o: Parameters<typeof createClient>[0]) => createClient({ ...o, apiBase: o.apiBase || scriptOrigin }),
  open: () => instance?.open(),
  close: () => instance?.close(),
  toggle: () => instance?.toggle(),
  send: (text: string) => instance?.send(text),
  reset: () => instance?.reset(),
  destroy: () => {
    instance?.destroy();
    instance = null;
  },
  get widget() {
    return instance;
  },
  DocketClient,
  DocketError,
  renderMarkdown,
};

declare global {
  interface Window {
    Docket?: typeof Docket;
  }
}

if (!window.Docket) {
  window.Docket = Docket;
  const attr = (name: string) => script?.getAttribute(name)?.trim() || undefined;
  const key = attr('data-key');
  if (key) {
    const theme = attr('data-theme');
    const position = attr('data-position');
    const start = () => {
      try {
        init({
          publishableKey: key,
          apiBase: attr('data-api-base'),
          theme: theme === 'light' || theme === 'dark' || theme === 'auto' ? theme : undefined,
          position: position === 'bottom-left' || position === 'bottom-right' ? position : undefined,
          accentColor: attr('data-accent-color'),
          open: attr('data-open') === 'true',
        });
      } catch (err) {
        console.error('[docket]', err instanceof Error ? err.message : err);
      }
    };
    if (document.body) start();
    else document.addEventListener('DOMContentLoaded', start, { once: true });
  }
}
