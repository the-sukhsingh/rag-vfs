/**
 * RAG-VFS Chatbot Standalone Embed Script
 * Embed on any website: <script src="https://your-domain/widget.js" data-workspace-id="acme-saas"></script>
 */

(function () {
  'use strict';

  const scriptTag = document.currentScript || document.querySelector('script[data-workspace-id]');
  const workspaceId = scriptTag?.getAttribute('data-workspace-id') || 'acme-saas';
  const baseUrl = scriptTag?.src ? new URL(scriptTag.src).origin : window.location.origin;

  // Prevent multiple injections
  if (document.getElementById('rag-vfs-widget-root')) return;

  const container = document.createElement('div');
  container.id = 'rag-vfs-widget-root';
  container.style.position = 'fixed';
  container.style.bottom = '20px';
  container.style.right = '20px';
  container.style.zIndex = '999999';
  container.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  // Floating trigger button
  const button = document.createElement('button');
  button.id = 'rag-vfs-widget-btn';
  button.innerHTML = '🤖';
  button.style.width = '52px';
  button.style.height = '52px';
  button.style.borderRadius = '50%';
  button.style.backgroundColor = '#10b981';
  button.style.color = '#ffffff';
  button.style.border = 'none';
  button.style.cursor = 'pointer';
  button.style.boxShadow = '0 10px 25px -5px rgba(16, 185, 129, 0.4)';
  button.style.fontSize = '24px';
  button.style.display = 'flex';
  button.style.alignItems = 'center';
  button.style.justifyContent = 'center';
  button.style.transition = 'transform 0.2s ease';

  button.onmouseenter = () => (button.style.transform = 'scale(1.08)');
  button.onmouseleave = () => (button.style.transform = 'scale(1)');

  // Iframe modal
  const iframe = document.createElement('iframe');
  iframe.id = 'rag-vfs-widget-iframe';
  iframe.src = `${baseUrl}/embed?workspaceId=${encodeURIComponent(workspaceId)}`;
  iframe.style.width = '380px';
  iframe.style.height = '580px';
  iframe.style.border = '1px solid #27272a';
  iframe.style.borderRadius = '16px';
  iframe.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.5)';
  iframe.style.display = 'none';
  iframe.style.position = 'absolute';
  iframe.style.bottom = '68px';
  iframe.style.right = '0';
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

