/* SOL1 one-tap copy · public page values only · v1 */
(() => {
  'use strict';
  const root = document.querySelector('main');
  if (!root || root.dataset.sol1CopyReady) return;
  root.dataset.sol1CopyReady = 'true';
  const style = document.createElement('style');
  style.textContent = '.sol1-copy-btn{display:inline-flex;justify-content:center;align-items:center;vertical-align:middle;min-height:44px;min-width:48px;margin:3px 4px;padding:7px 10px;border:1px solid #08788a;border-radius:10px;background:#e1f7f3;color:#074c5b;font:700 13px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;cursor:pointer;white-space:nowrap;text-decoration:none;box-shadow:none;max-width:100%}.sol1-copy-btn:hover{background:#c8eee8}.sol1-copy-btn:focus-visible{outline:3px solid #e73a9e;outline-offset:3px}.sol1-copy-value{overflow-wrap:anywhere;word-break:break-word}.sol1-copy-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 12px;margin:8px 0;border:1px solid #a7d7d1;border-radius:12px;max-width:100%;min-width:0}.sol1-copy-row code{flex:1 1 220px;min-width:0;overflow-wrap:anywhere;word-break:break-word}.sol1-copy-row .sol1-copy-btn{flex:0 0 auto}.sol1-copy-row strong{flex:1 0 100%}.sol1-copy-manual{display:block;max-width:100%;margin:5px 0;font-size:13px}.sol1-copy-manual textarea{display:block;width:100%;min-height:56px;font:inherit;box-sizing:border-box;border:1px solid #08788a;border-radius:8px;padding:6px}.sol1-copy-live{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}html[data-theme="dark"] .sol1-copy-btn{background:#12394a;border-color:#62bfc9;color:#b8f2ff}html[data-theme="dark"] .sol1-copy-btn:hover{background:#1b5264}html[data-theme="dark"] .sol1-copy-row{border-color:#31596b}html[data-theme="dark"] .sol1-copy-manual textarea{background:#0d3043;color:#e2f3fa}';
  document.head.append(style);
  const live = document.createElement('div');
  live.className = 'sol1-copy-live';
  live.setAttribute('role','status');
  live.setAttribute('aria-live','polite');
  document.body.append(live);
  let fallback = null;
  const timers = new WeakMap();
  function announce(message) {
    live.textContent = message;
  }
  function legacyCopy(value) {
    const field = document.createElement('textarea');
    field.value = value;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px;';
    const previous = document.activeElement;
    document.body.append(field);
    field.focus({preventScroll:true});
    field.select();
    field.setSelectionRange(0, field.value.length);
    let ok = false;
    try { ok = document.execCommand('copy') === true; } catch (_) {}
    field.remove();
    if (previous && previous.focus) previous.focus({preventScroll:true});
    return ok;
  }
  function manualCopy(button, value) {
    const box = document.createElement('div');
    box.className = 'sol1-copy-manual';
    const caption = document.createElement('label');
    caption.textContent = 'Clipboard unavailable. Select and copy this value:';
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.value = value;
    field.setAttribute('aria-label','Value to copy manually');
    box.append(caption,field);
    // Avoid putting a block inside a table cell's inline element.
    button.after(box);
    fallback = box;
    field.focus({preventScroll:true});
    field.select();
    field.setSelectionRange(0, field.value.length);
    announce('Clipboard unavailable. Value selected for manual copying.');
  }
  async function copy(button, value, label, original) {
    if (fallback) { fallback.remove(); fallback = null; }
    if (timers.has(button)) clearTimeout(timers.get(button));
    let ok = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try { await navigator.clipboard.writeText(value); ok = true; } catch (_) {}
    }
    if (!ok) ok = legacyCopy(value);
    if (ok) {
      button.textContent = 'Copied ✓';
      announce(label + ' copied.');
      timers.set(button,setTimeout(() => { button.textContent = original; },2200));
    } else {
      button.textContent = original;
      manualCopy(button,value);
    }
  }
  function configure(button,value,label,existing=false) {
    if (!value || button.dataset.sol1CopyBound) return;
    button.dataset.sol1CopyBound = 'true';
    button.classList.add('sol1-copy-btn');
    button.type = 'button';
    button.setAttribute('aria-label','Copy '+label);
    const original = button.textContent.trim();
    button.addEventListener('click',e => {
      e.preventDefault();
      if (existing) e.stopImmediatePropagation();
      copy(button,value,label,original);
    },{capture:true});
  }
  function buttonFor(value,label,caption='Copy') {
    const button = document.createElement('button');
    button.textContent = caption;
    configure(button,value,label);
    return button;
  }
  const existing = [
    ['copy-flash','flash-contract','contract address'],
    ['copy-bdagexplorer-rpc','bdagexplorer-rpc','RPC URL'],
    ['copy-peer','peer-command','Ubuntu command'],
    ['copy-template','proposal-template','idea template']
  ];
  for (const [buttonId,valueId,label] of existing) {
    const b = document.getElementById(buttonId), el = document.getElementById(valueId);
    if (b && el) {
      const value = el.tagName==='TEXTAREA' ? el.value : el.textContent;
      el.dataset.sol1CopyTarget='true';
      configure(b,value,label,true);
    }
  }
  function publicURL(value) {
    try {
      const u = new URL(value);
      if (!['http:','https:','stratum+tcp:'].includes(u.protocol) || u.username || u.password) return false;
      if (/^(?:localhost|127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[)/i.test(u.hostname)) return false;
      // Do not make credential-bearing or one-time links copyable.
      if ([...u.searchParams.keys()].some(k => /^(?:token|key|secret|password|signature|auth|apikey|access_token)$/i.test(k))) return false;
      return u.hostname.includes('.');
    } catch (_) { return false; }
  }
  function labelFor(value) {
    if (/^stratum\+tcp:\/\//i.test(value)) return 'mining pool address';
    if (/^https?:\/\/rpc[.-]/i.test(value)) return 'RPC URL';
    if (/^0x[0-9a-f]{40}$/i.test(value)) return 'public address';
    if (/^(?:0x)?[0-9a-f]{64}$/i.test(value)) return 'hash';
    if (/^\/(?:ask|quest)$/i.test(value)) return 'Discord command '+value;
    return 'link';
  }
  const canonical = document.querySelector('link[rel="canonical"]');
  const pageURL = canonical && canonical.getAttribute('href');
  if (publicURL(pageURL || '')) {
    const pageButton=buttonFor(pageURL,'page link','Copy page link');
    const heading=root.querySelector('h1');
    if (heading) heading.after(pageButton); else root.prepend(pageButton);
  }
  const exactValue = /^(?:0x[0-9a-f]{64}|0x[0-9a-f]{40}|[0-9a-f]{64}|\/(?:ask|quest))$/i;
  function isValue(value) {
    return exactValue.test(value) || publicURL(value);
  }
  const ignore = '[data-sol1-copy-target], [data-sol1-copy-bound], .sol1-copy-manual, button, input, textarea, select, script, style, nav, header, footer, summary, [hidden], [aria-hidden="true"]';
  const targetEls = [...root.querySelectorAll('pre, code, strong, dd, span, .wallet, a[href]')];
  for (const el of targetEls) {
    if (!el.isConnected || el.closest(ignore)) continue;
    const value = el.textContent.trim();
    if (!value) continue;
    if (el.tagName==='PRE') {
      const command = el.textContent;
      el.dataset.sol1CopyTarget='true';
      el.before(buttonFor(command,'complete command','Copy command'));
      continue;
    }
    if (el.closest('pre') || el.querySelector('a, code, strong, pre, button, [data-sol1-copy-target]')) continue;
    if (el.tagName==='A') {
      const href=el.getAttribute('href');
      if (!publicURL(href)) continue;
      const raw = publicURL(value) ? value : '';
      if (!raw && !el.matches('.go,.btn,.rpc-cta,.action-secondary') && el.parentElement.textContent.trim() !== value) continue;
      el.dataset.sol1CopyTarget='true';
      el.classList.add('sol1-copy-value');
      const content=raw || href;
      el.after(buttonFor(content,labelFor(content),raw?'Copy':'Copy link'));
    } else if (el.tagName==='DD' && el.previousElementSibling && /^(Network name|Chain ID|Currency symbol)$/i.test(el.previousElementSibling.textContent.trim())) {
      el.dataset.sol1CopyTarget='true';
      el.after(buttonFor(value,el.previousElementSibling.textContent.trim()));
    } else if (!el.closest('a') && isValue(value)) {
      el.dataset.sol1CopyTarget='true';
      el.classList.add('sol1-copy-value');
      el.after(buttonFor(value,labelFor(value)));
    }
  }
  // Values embedded in otherwise ordinary text, preserving every non-value character.
  const tokenPattern = /(?:stratum\+tcp|https?):\/\/[^\s<>"'\u201c\u201d\u2018\u2019]+|(?<![0-9a-z])(?:0x[0-9a-f]{64}|0x[0-9a-f]{40}|[0-9a-f]{64})(?![0-9a-z])/gi;
  const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent=node.parentElement;
    if (!parent || parent.closest(ignore+', a, code, pre, svg, option')) continue;
    const original=node.nodeValue;
    const matches=[...original.matchAll(tokenPattern)];
    if (!matches.length) continue;
    const fragment=document.createDocumentFragment();
    let start=0, count=0;
    for (const match of matches) {
      const value=match[0].replace(/[.,;:!?)\]}]+$/g,'');
      if (!isValue(value)) continue;
      fragment.append(document.createTextNode(original.slice(start,match.index)));
      const span=document.createElement('span');
      span.className='sol1-copy-value';
      span.dataset.sol1CopyTarget='true';
      span.textContent=value;
      fragment.append(span,buttonFor(value,labelFor(value)));
      start=match.index+value.length;
      count++;
    }
    if(count){
      fragment.append(document.createTextNode(original.slice(start)));
      node.replaceWith(fragment);
    }
  }
})();
