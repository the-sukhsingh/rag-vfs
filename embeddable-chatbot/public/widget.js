/**
 * RAG-VFS Chatbot Standalone Embed Script
 * Embed on any website:
 * <script src="https://rag-vfs-bot.kiroween.dev/widget.js" data-workspace-id="acme-saas" data-accent-color="#10b981"></script>
 */

(function () {
  'use strict';

  const scriptTag =
    document.currentScript ||
    document.querySelector('script[data-workspace-id]') ||
    document.querySelector('script[data-api-key]');

  const workspaceId =
    scriptTag?.getAttribute('data-workspace-id') ||
    scriptTag?.getAttribute('data-api-key') ||
    'acme-saas';

  const accentColor = scriptTag?.getAttribute('data-accent-color') || '#10b981';
  const position = scriptTag?.getAttribute('data-position') || 'bottom-right';
  const baseUrl = scriptTag?.src ? new URL(scriptTag.src).origin : window.location.origin;

  // Prevent duplicate injections
  if (document.getElementById('rag-vfs-widget-root')) return;

  const container = document.createElement('div');
  container.id = 'rag-vfs-widget-root';
  container.style.position = 'fixed';
  container.style.bottom = '20px';
  container.style[position === 'bottom-left' ? 'left' : 'right'] = '20px';
  container.style.zIndex = '999999';
  container.style.fontFamily =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  // Floating trigger button
  const button = document.createElement('button');
  button.id = 'rag-vfs-widget-btn';
  button.innerHTML = '🤖';
  button.style.width = '52px';
  button.style.height = '52px';
  button.style.borderRadius = '50%';
  button.style.backgroundColor = accentColor;
  button.style.color = '#ffffff';
  button.style.border = 'none';
  button.style.cursor = 'pointer';
  button.style.boxShadow = `0 10px 25px -5px ${accentColor}66`;
  button.style.fontSize = '24px';
  button.style.display = 'flex';
  button.style.alignItems = 'center';
  button.style.justifyContent = 'center';
  button.style.transition = 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)';

  button.onmouseenter = () => (button.style.transform = 'scale(1.08)');
  button.onmouseleave = () => (button.style.transform = 'scale(1)');

  // Iframe modal
  const iframe = document.createElement('iframe');
  iframe.id = 'rag-vfs-widget-iframe';
  iframe.src = `${baseUrl}/embed?workspaceId=${encodeURIComponent(workspaceId)}`;
  iframe.style.width = '380px';
  iframe.style.height = '580px';
  iframe.style.maxWidth = 'calc(100vw - 40px)';
  iframe.style.maxHeight = 'calc(100vh - 100px)';
  iframe.style.border = '1px solid #27272a';
  iframe.style.borderRadius = '16px';
  iframe.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.5)';
  iframe.style.display = 'none';
  iframe.style.position = 'absolute';
  iframe.style.bottom = '68px';
  iframe.style[position === 'bottom-left' ? 'left' : 'right'] = '0';
  iframe.style.backgroundColor = '#090a0f';

  let isOpen = false;
  button.onclick = () => {
    isOpen = !isOpen;
    iframe.style.display = isOpen ? 'block' : 'none';
    button.innerHTML = isOpen ? '✕' : '🤖';
  };

  container.appendChild(iframe);
  container.appendChild(button);
  document.body.appendChild(container);
})();
