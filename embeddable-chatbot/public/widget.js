/**
 * Embeddable chat widget loader.
 *
 * <script src="https://YOUR_HOST/widget.js" data-key="pk_live_..."></script>
 *
 * Optional attributes: data-accent-color, data-position (bottom-right|bottom-left),
 * data-theme (light|dark|auto), data-open (true|false), data-title,
 * data-host (alias data-api-base): origin of the chatbot app, e.g. http://localhost:3001.
 * Defaults to the origin the script is loaded from. Set it only if widget.js is
 * served from somewhere other than the chatbot app (CDN, static server, copy).
 *
 * API: window.DocketWidget = { open, close, toggle, clear, destroy }
 */
(function () {
  'use strict';

  if (window.DocketWidget && window.DocketWidget.__mounted) return;

  var script =
    document.currentScript ||
    document.querySelector('script[data-key]') ||
    document.querySelector('script[data-public-key]') ||
    document.querySelector('script[data-api-key]') ||
    document.querySelector('script[data-workspace-id]');

  function attr(names) {
    if (!script) return '';
    for (var i = 0; i < names.length; i++) {
      var v = script.getAttribute(names[i]);
      if (v && v.trim()) return v.trim();
    }
    return '';
  }

  var key = attr(['data-key', 'data-public-key', 'data-api-key', 'data-workspace-id']);
  if (!key) {
    console.error('[widget] Missing data-key attribute. Add data-key="pk_live_..." to the script tag.');
    return;
  }
  if (key.indexOf('sk_') === 0) {
    console.error('[widget] Secret keys (sk_) must never be used in the browser. Use a publishable pk_ key.');
    return;
  }

  var accent = attr(['data-accent-color']);
  var position = attr(['data-position']) === 'bottom-left' ? 'bottom-left' : attr(['data-position']) ? 'bottom-right' : '';
  var theme = attr(['data-theme']);
  if (theme !== 'light' && theme !== 'dark') theme = 'auto';
  var autoOpen = attr(['data-open']) === 'true';
  var title = attr(['data-title']) || 'Open chat';

  var baseUrl = window.location.origin;
  try {
    if (script && script.src) baseUrl = new URL(script.src, window.location.href).origin;
  } catch (e) {}
  var hostOverride = attr(['data-host', 'data-api-base']);
  if (hostOverride) {
    try {
      var u = new URL(hostOverride, window.location.href);
      if (u.protocol === 'http:' || u.protocol === 'https:') baseUrl = u.origin;
      else console.error('[widget] data-host must be an http(s) URL.');
    } catch (e) {
      console.error('[widget] Invalid data-host value: ' + hostOverride);
    }
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  function icon(paths) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '26');
    svg.setAttribute('height', '26');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    paths.forEach(function (d) {
      var p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }

  var state = { open: false, ready: false, destroyed: false };
  var host, button, frame, chatIcon, closeIcon, style;
  var pendingMessages = [];

  function mount() {
    if (state.destroyed || document.getElementById('docket-widget-root')) return;

    var sideProp = position === 'bottom-left' ? 'left' : 'right';

    style = document.createElement('style');
    style.id = 'docket-widget-style';
    style.textContent =
      '#docket-widget-root{position:fixed;bottom:20px;right:20px;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
      '#docket-widget-root.docket-left{right:auto;left:20px}' +
      '#docket-widget-root *{box-sizing:border-box}' +
      '#docket-widget-btn{position:relative;width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 25px -5px rgba(0,0,0,.35);transition:transform .2s cubic-bezier(.16,1,.3,1);padding:0}' +
      '#docket-widget-btn:hover{transform:scale(1.08)}' +
      '#docket-widget-btn:active{transform:scale(.96)}' +
      '#docket-widget-btn:focus-visible{outline:3px solid rgba(255,255,255,.9);outline-offset:2px}' +
      '#docket-widget-frame{position:absolute;bottom:72px;right:0;width:380px;height:600px;max-width:calc(100vw - 40px);max-height:calc(100vh - 110px);border:1px solid rgba(128,128,128,.3);border-radius:16px;box-shadow:0 25px 50px -12px rgba(0,0,0,.45);background:#fff;opacity:0;transform:translateY(12px) scale(.97);transform-origin:bottom right;pointer-events:none;visibility:hidden;transition:opacity .2s ease,transform .2s cubic-bezier(.16,1,.3,1),visibility 0s linear .2s}' +
      '#docket-widget-root.docket-left #docket-widget-frame{right:auto;left:0;transform-origin:bottom left}' +
      '#docket-widget-frame.docket-open{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .2s ease,transform .2s cubic-bezier(.16,1,.3,1),visibility 0s}' +
      '@media (max-width:480px){#docket-widget-root #docket-widget-frame{position:fixed;top:0;left:0;right:0;bottom:0;width:100vw;height:100%;max-width:none;max-height:none;border:none;border-radius:0}#docket-widget-root.docket-is-open #docket-widget-btn{display:none}}' +
      '@media (prefers-reduced-motion:reduce){#docket-widget-root *{transition:none!important}}';
    document.head.appendChild(style);

    host = document.createElement('div');
    host.id = 'docket-widget-root';
    if (sideProp === 'left') host.classList.add('docket-left');

    var params = new URLSearchParams();
    params.set('key', key);
    if (accent) params.set('accent', accent);
    if (theme !== 'auto') params.set('theme', theme);
    params.set('host', window.location.origin);
    if (title !== 'Open chat') params.set('title', title);

    frame = document.createElement('iframe');
    frame.id = 'docket-widget-frame';
    frame.title = 'Chat assistant';
    frame.setAttribute('allow', 'clipboard-write');
    frame.src = baseUrl + '/embed?' + params.toString();
    frame.addEventListener('load', function () {
      state.ready = true;
      pendingMessages.splice(0).forEach(post);
    });

    button = document.createElement('button');
    button.id = 'docket-widget-btn';
    button.type = 'button';
    button.setAttribute('aria-label', title);
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'docket-widget-frame');
    button.style.backgroundColor = accent || '#10b981';
    chatIcon = icon(['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z']);
    closeIcon = icon(['M18 6 6 18', 'm6 6 12 12']);
    closeIcon.style.opacity = '0';
    closeIcon.style.transform = 'rotate(-90deg)';
    button.appendChild(chatIcon);
    button.appendChild(closeIcon);
    button.addEventListener('click', toggle);

    host.appendChild(frame);
    host.appendChild(button);
    document.body.appendChild(host);

    if (autoOpen) open();
    applyRemoteBranding();
  }

  /** Uses the group's dashboard branding for the launcher unless the tag overrides it. */
  function applyRemoteBranding() {
    if (accent && position) return;
    var url = baseUrl + '/api/widget-config?key=' + encodeURIComponent(key) + '&host=' + encodeURIComponent(window.location.origin);
    fetch(url)
      .then(function (r) {
        if (r.status === 404) {
          console.warn(
            '[widget] ' + baseUrl + '/api/widget-config returned 404. widget.js must be loaded from the chatbot app\'s origin ' +
              '(for example http://localhost:3001/widget.js), or set data-host to that origin.'
          );
        }
        return r.json();
      })
      .then(function (data) {
        if (!host || !data || !data.success || !data.config) {
          if (data && data.error) console.error('[widget] ' + data.error);
          return;
        }
        var c = data.config;
        if (!accent && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.accentColor || '')) {
          button.style.backgroundColor = c.accentColor;
        }
        if (!position && c.position === 'bottom-left') host.classList.add('docket-left');
      })
      .catch(function () {});
  }

  function render() {
    if (!host) return;
    frame.classList.toggle('docket-open', state.open);
    host.classList.toggle('docket-is-open', state.open);
    button.setAttribute('aria-expanded', state.open ? 'true' : 'false');
    button.setAttribute('aria-label', state.open ? 'Close chat' : title);
    chatIcon.style.opacity = state.open ? '0' : '1';
    chatIcon.style.transform = state.open ? 'rotate(90deg)' : 'none';
    closeIcon.style.opacity = state.open ? '1' : '0';
    closeIcon.style.transform = state.open ? 'none' : 'rotate(-90deg)';
  }

  function post(msg) {
    if (!frame || !frame.contentWindow) return;
    if (!state.ready) {
      pendingMessages.push(msg);
      return;
    }
    frame.contentWindow.postMessage(msg, baseUrl);
  }

  function open() {
    if (!host) return;
    state.open = true;
    render();
    post({ source: 'docket-widget', type: 'opened' });
  }
  function close() {
    if (!host) return;
    state.open = false;
    render();
    if (button && document.activeElement && frame && document.activeElement === frame) button.focus();
  }
  function toggle() {
    state.open ? close() : open();
  }
  function clear() {
    post({ source: 'docket-widget', type: 'clear' });
  }

  function onMessage(e) {
    if (e.origin !== baseUrl || !frame || e.source !== frame.contentWindow) return;
    var d = e.data;
    if (!d || d.source !== 'docket-embed') return;
    if (d.type === 'close') close();
  }

  function onKey(e) {
    if (e.key === 'Escape' && state.open) close();
  }

  function destroy() {
    state.destroyed = true;
    window.removeEventListener('message', onMessage);
    document.removeEventListener('keydown', onKey);
    if (host && host.parentNode) host.parentNode.removeChild(host);
    if (style && style.parentNode) style.parentNode.removeChild(style);
    host = button = frame = null;
    window.DocketWidget.__mounted = false;
  }

  window.addEventListener('message', onMessage);
  document.addEventListener('keydown', onKey);

  window.DocketWidget = {
    __mounted: true,
    open: open,
    close: close,
    toggle: toggle,
    clear: clear,
    destroy: destroy,
  };

  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount);
  }
})();
