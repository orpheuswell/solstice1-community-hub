/* SOL1 opt-in Nodal read-only quote embed. No wallet or transaction code. */
(() => {
  'use strict';
  const BASE = 'https://nodaldex.fyi/embed/swap/';
  const REEF = '0xb7a1e198767bf0fd4c1c3805b9757369e1c3f416';
  document.querySelectorAll('[data-sol1-nodal-quote]').forEach((section) => {
    const button = section.querySelector('[data-quote-toggle]');
    const panel = section.querySelector('[data-quote-frame]');
    const status = section.querySelector('[data-quote-status]');
    if (!button || !panel || !status) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') {
        panel.replaceChildren();
        panel.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        button.textContent = 'Load live quote';
        status.textContent = 'Quote tool closed.';
        return;
      }
      const url = new URL(BASE);
      url.searchParams.set('from', 'BDAG');
      url.searchParams.set('to', REEF);
      url.searchParams.set('theme', document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
      const frame = document.createElement('iframe');
      frame.title = 'Nodal read-only swap quote';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
      frame.setAttribute('referrerpolicy', 'no-referrer');
      frame.setAttribute('allow', "payment 'none'; clipboard-write 'none'; geolocation 'none'; camera 'none'; microphone 'none'");
      frame.width = '420';
      frame.height = '480';
      frame.style.cssText = 'display:block;width:100%;max-width:420px;height:480px;border:0;border-radius:16px;margin:0 auto';
      frame.src = url.href;
      panel.hidden = false;
      panel.replaceChildren(frame);
      button.setAttribute('aria-expanded', 'true');
      button.textContent = 'Close quote tool';
      status.textContent = 'Nodal quote tool opened. This is a third-party estimate.';
    });
  });
})();
