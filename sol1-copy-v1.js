/* SOL1 one-tap copy · public page values only · v1.2 */
(() => {
  'use strict';
  const root = document.querySelector('main');
  if (!root || root.dataset.sol1CopyReady) return;
  root.dataset.sol1CopyReady = 'true';
  const style = document.createElement('style');
  style.textContent = '.sol1-copy-btn{display:inline-flex;justify-content:center;align-items:center;vertical-align:middle;min-height:44px;min-width:48px;margin:3px 4px;padding:7px 10px;border:1px solid #08788a;border-radius:10px;background:#e1f7f3;color:#074c5b;font:700 13px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;cursor:pointer;white-space:nowrap;text-decoration:none;box-shadow:none;max-width:100%}.sol1-copy-btn:hover{background:#c8eee8}.sol1-copy-btn:focus-visible{outline:3px solid #e73a9e;outline-offset:3px}.sol1-copy-value{overflow-wrap:anywhere;word-break:break-word}.sol1-copy-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 12px;margin:8px 0;border:1px solid #a7d7d1;border-radius:12px;max-width:100%;min-width:0}.sol1-copy-row code{flex:1 1 220px;min-width:0;overflow-wrap:anywhere;word-break:break-word}.sol1-copy-row .sol1-copy-btn{flex:0 0 auto}.sol1-copy-row strong{flex:1 0 100%}.sol1-copy-manual{display:block;max-width:100%;margin:5px 0;font-size:13px}.sol1-copy-manual textarea{display:block;width:100%;min-height:56px;font:inherit;box-sizing:border-box;border:1px solid #08788a;border-radius:8px;padding:6px}.sol1-copy-live{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}html[data-theme="dark"] .sol1-copy-btn{background:#12394a;border-color:#62bfc9;color:#b8f2ff}html[data-theme="dark"] .sol1-copy-btn:hover{background:#1b5264}html[data-theme="dark"] .sol1-copy-row{border-color:#31596b}html[data-theme="dark"] .sol1-copy-manual textarea{background:#0d3043;color:#e2f3fa}';
  style.textContent += `
.sol1-copy-pair{display:inline-flex;align-items:center;gap:8px;max-width:100%;min-width:0;vertical-align:middle;white-space:normal;box-sizing:border-box}
.sol1-copy-pair>.sol1-copy-value{flex:1 1 auto;min-width:0;max-width:100%;overflow-wrap:anywhere;word-break:break-word;white-space:normal}
.sol1-copy-pair>.sol1-copy-btn{flex:0 0 48px;width:48px;min-width:48px;margin:0;box-sizing:border-box;padding:7px 5px}
.sol1-copy-pair.sol1-copy-line{display:flex;width:100%;margin:8px 0;align-items:center}
.sol1-copy-line>.sol1-copy-value{flex:1 1 0;min-width:0}
.sol1-copy-line+br{display:none}
.sol1-copy-pair:has(.sol1-copy-manual){flex-wrap:wrap}
.sol1-copy-pair>.sol1-copy-manual{flex:1 0 100%;min-width:0}
.sol1-copy-row{display:grid;grid-template-columns:minmax(0,1fr) 48px;gap:8px;align-items:center;box-sizing:border-box}
.sol1-copy-row strong,.sol1-copy-row .sol1-copy-manual{grid-column:1/-1}
.sol1-copy-row>.sol1-copy-btn{width:48px;min-width:48px;margin:0;padding:7px 5px}
.sol1-copy-solo{display:flex;margin-inline-start:auto;margin-inline-end:0;max-width:100%}
.sol1-copy-report{font-size:14px;padding:9px 14px;margin-block:8px 15px}
.sol1-copy-btn{gap:8px}
.sol1-copy-icon{display:block;flex:0 0 19px;width:19px;height:19px;pointer-events:none}
.sol1-copy-icon-text{min-width:0;white-space:normal;text-align:left}
@media(max-width:360px){.sol1-copy-pair>.sol1-copy-btn,.sol1-copy-row>.sol1-copy-btn{width:48px;min-width:48px;flex-basis:48px}.sol1-copy-row{grid-template-columns:minmax(0,1fr) 48px}.sol1-copy-pair{gap:6px}}
`;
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
    caption.textContent = 'Clipboard unavailable. Select this text and copy it manually:';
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
  // Overlapping squares indicate a clipboard action. A checkmark confirms success.
  function drawIcon(button, caption, done=false) {
    const ns='http://www.w3.org/2000/svg';
    const icon=document.createElementNS(ns,'svg');
    icon.setAttribute('class','sol1-copy-icon');
    icon.setAttribute('viewBox','0 0 24 24');
    icon.setAttribute('fill','none');
    icon.setAttribute('stroke','currentColor');
    icon.setAttribute('stroke-width','1.8');
    icon.setAttribute('stroke-linecap','round');
    icon.setAttribute('stroke-linejoin','round');
    icon.setAttribute('aria-hidden','true');
    icon.setAttribute('focusable','false');
    function path(d) {
      const e=document.createElementNS(ns,'path'); e.setAttribute('d',d); icon.append(e);
    }
    if (done) path('M5 12l4 4L19 6');
    else {
      const rect=document.createElementNS(ns,'rect');
      for (const [k,v] of Object.entries({x:8,y:8,width:12,height:12,rx:2})) rect.setAttribute(k,String(v));
      icon.append(rect);
      path('M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2');
    }
    button.replaceChildren(icon);
    if (caption) {
      const t=document.createElement('span');
      t.className='sol1-copy-icon-text';
      t.textContent=caption;
      button.append(t);
    }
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
      drawIcon(button,original,true);
      announce(label + ' copied.');
      timers.set(button,setTimeout(() => { drawIcon(button,original); },2200));
    } else {
      drawIcon(button,original);
      manualCopy(button,value);
    }
  }
  function configure(button,value,label,existing=false) {
    if (!value || button.dataset.sol1CopyBound) return;
    button.dataset.sol1CopyBound = 'true';
    button.classList.add('sol1-copy-btn');
    button.type = 'button';
    button.setAttribute('aria-label','Copy '+label);
    const originalText = button.textContent.trim();
    const original = /^Copy(?: link)?$/i.test(originalText) ? '' :
      originalText.replace(/^Copy /i,'').replace(/^full /,'Full ');
    button.title='Copy '+label;
    drawIcon(button,original);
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
  // Keep each value and its action together. Standalone values share one aligned right column.
  function boundary(node, direction) {
    while (node && node.nodeType===3 && !node.nodeValue.trim()) node=node[direction];
    return !node || (node.nodeType===1 && node.tagName==='BR');
  }
  function pair(el, button, forceLine=false) {
    const parent=el.parentElement;
    if (parent.classList.contains('sol1-copy-row')) { el.classList.add('sol1-copy-value'); el.after(button); return; }
    const line=forceLine || (boundary(el.previousSibling,'previousSibling') && boundary(el.nextSibling,'nextSibling'));
    const wrap=document.createElement('span');
    wrap.className='sol1-copy-pair'+(line?' sol1-copy-line':'');
    el.classList.add('sol1-copy-value');
    el.before(wrap);
    wrap.append(el,button);
  }
  function solo(button) {
    button.classList.add('sol1-copy-solo');
    return button;
  }
  // Serialize the original report, including closed details, tables, links and commands.
  // Capture before generating copy controls so UI labels never enter the clipboard.
  function reportText(section, includeDetails=true) {
    const blocks=new Set(['ARTICLE','SECTION','DIV','P','H1','H2','H3','H4','H5','H6','UL','OL','TABLE','CAPTION','DETAILS','BLOCKQUOTE']);
    function read(node) {
      if (node.nodeType===3) return node.nodeValue.replace(/\s+/g,' ');
      if (node.nodeType!==1 || /^(BUTTON|SCRIPT|STYLE|SUMMARY)$/.test(node.tagName) || node.hidden || node.getAttribute('aria-hidden')==='true') return '';
      const tag=node.tagName;
      if (!includeDetails && tag==='DETAILS') return '';
      if (tag==='BR') return '\n';
      if (tag==='PRE') return '\n'+node.textContent.trim()+'\n';
      if (tag==='TR') return '\n'+[...node.children].map(c=>read(c).trim()).join(' | ')+'\n';
      const inner=[...node.childNodes].map(read).join('');
      if (tag==='A') {
        const href=node.getAttribute('href');
        try {
          const url=new URL(href,document.baseURI).href;
          if (publicURL(url) && inner.trim()!==url && inner.trim()!==href) return inner+' ('+url+')';
        } catch (_) {}
      }
      if (tag==='LI') return '\n• '+inner.trim()+'\n';
      return blocks.has(tag)?'\n'+inner.trim()+'\n':inner;
    }
    return read(section).replace(/[ \t]+\n/g,'\n').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
  }
  const report=root.querySelector('#evidence-part-7');
  if (report) {
    const value=reportText(report);
    const heading=report.querySelector('h3');
    if (value && heading) {
      const summary=reportText(report,false)+'\n\nFull report: '+new URL('news.html#evidence-part-7',document.baseURI).href;
      const brief=solo(buttonFor(summary,'Part 7 summary','Copy Part 7 summary'));
      const button=solo(buttonFor(value,'full Part 7 report','Copy full Part 7 report'));
      brief.classList.add('sol1-copy-report');
      button.classList.add('sol1-copy-report');
      heading.after(brief,button);
    }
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
      solo(b);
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
    const pageButton=solo(buttonFor(pageURL,'page link','Copy page link'));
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
      el.before(solo(buttonFor(command,'complete command','Copy command')));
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
      pair(el,buttonFor(content,labelFor(content),raw?'Copy':'Copy link'),el.parentElement.classList.contains('evidence-links'));
    } else if (el.tagName==='DD' && el.previousElementSibling && /^(Network name|Chain ID|Currency symbol)$/i.test(el.previousElementSibling.textContent.trim())) {
      el.dataset.sol1CopyTarget='true';
      const span=document.createElement('span');
      span.textContent=value;
      el.replaceChildren(span);
      pair(span,buttonFor(value,el.previousElementSibling.textContent.trim()),true);
    } else if (!el.closest('a') && isValue(value)) {
      el.dataset.sol1CopyTarget='true';
      el.classList.add('sol1-copy-value');
      pair(el,buttonFor(value,labelFor(value)));
    }
  }
  // Separator dots are unnecessary when the links are now separate aligned rows.
  for (const group of root.querySelectorAll('.evidence-links')) {
    for (const child of [...group.childNodes]) {
      if (child.nodeType===3 && child.nodeValue.trim()==='·' &&
          child.previousSibling?.nodeType===1 && child.nextSibling?.nodeType===1 &&
          child.previousSibling.classList.contains('sol1-copy-line') &&
          child.nextSibling.classList.contains('sol1-copy-line')) child.remove();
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
      const wrap=document.createElement('span');
      const before=original.slice(0,match.index).trim();
      const after=original.slice(match.index+value.length).trim();
      const line=!before && !after && boundary(node.previousSibling,'previousSibling') && boundary(node.nextSibling,'nextSibling');
      wrap.className='sol1-copy-pair'+(line?' sol1-copy-line':'');
      wrap.append(span,buttonFor(value,labelFor(value)));
      fragment.append(wrap);
      start=match.index+value.length;
      count++;
    }
    if(count){
      fragment.append(document.createTextNode(original.slice(start)));
      node.replaceWith(fragment);
    }
  }
})();
