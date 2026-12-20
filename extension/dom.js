(function (root) {
  'use strict';

  const SKIP = 'script, style, noscript, textarea, input, select, option, code, pre, kbd, samp, svg, math, [contenteditable], [data-lei-euro-skip], [data-lei-euro]';
  const MAX_TEXT = 20000;
  const CAP = 5000;
  const state = { count: 0 };

  function core() {
    return root.LeiEuroCore || (typeof require !== 'undefined' ? require('./core.js') : null);
  }

  function title(match, info) {
    return 'Original: ' + match.original + '. Rate: 1 EUR = ' + info.rate + ' RON (' + info.source + ', ' + info.date + ')';
  }

  function buildSpan(doc, match, info, settings) {
    const c = core();
    const span = doc.createElement('span');
    span.className = 'lei-euro-price';
    span.setAttribute('data-lei-euro', '1');
    span.setAttribute('data-original', match.original);
    span.setAttribute('title', title(match, info));
    const text = c.formatConverted(match, info.rate, settings);
    if (settings.mode === 'replace') {
      span.textContent = text;
    } else {
      span.appendChild(doc.createTextNode(match.original));
      const conv = doc.createElement('span');
      conv.className = 'lei-euro-conv';
      conv.textContent = text.slice(match.original.length);
      span.appendChild(conv);
    }
    return span;
  }

  function convertNode(node, info, settings) {
    const text = node.nodeValue;
    if (!text || text.length > MAX_TEXT) return;
    const matches = core().findPrices(text, { direction: settings.direction });
    if (!matches.length) return;
    const doc = node.ownerDocument;
    const frag = doc.createDocumentFragment();
    let pos = 0;
    for (const m of matches) {
      if (state.count >= CAP) break;
      if (m.start > pos) frag.appendChild(doc.createTextNode(text.slice(pos, m.start)));
      frag.appendChild(buildSpan(doc, m, info, settings));
      state.count++;
      pos = m.end;
    }
    if (pos < text.length) frag.appendChild(doc.createTextNode(text.slice(pos)));
    node.parentNode.replaceChild(frag, node);
  }

  function collect(rootNode) {
    const doc = rootNode.ownerDocument || rootNode;
    const walker = doc.createTreeWalker(rootNode, 4, {
      acceptNode(n) {
        const p = n.parentElement;
        return p && !p.closest(SKIP) ? 1 : 2;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  }

  /**
   * Converts all prices below rootNode. Safe to call repeatedly.
   * @param {Node} rootNode
   * @param {{rate: string, source: string, date: string}} info
   * @param {object} settings normalized settings
   */
  function convertTree(rootNode, info, settings) {
    const html = (rootNode.ownerDocument || rootNode).documentElement;
    for (const n of collect(rootNode)) {
      if (state.count >= CAP) {
        html.setAttribute('data-lei-euro-capped', '1');
        break;
      }
      convertNode(n, info, settings);
    }
  }

  /**
   * Replaces every converted span with its original text.
   * @param {Node} rootNode
   */
  function restoreTree(rootNode) {
    const doc = rootNode.ownerDocument || rootNode;
    const parents = new Set();
    for (const s of Array.from(rootNode.querySelectorAll('span[data-lei-euro]'))) {
      parents.add(s.parentNode);
      s.parentNode.replaceChild(doc.createTextNode(s.getAttribute('data-original')), s);
    }
    parents.forEach((p) => p.normalize());
    state.count = 0;
    doc.documentElement.removeAttribute('data-lei-euro-capped');
  }

  /**
   * Starts a debounced observer that converts added or changed text.
   * @returns {{stop: function(): void}}
   */
  function observe(doc, getConfig) {
    let busy = false;
    let timer = null;
    const pending = new Set();
    const obs = new root.MutationObserver((records) => {
      if (busy) return;
      for (const r of records) pending.add(r.type === 'characterData' ? r.target.parentNode : r.target);
      clearTimeout(timer);
      timer = setTimeout(() => {
        const cfg = getConfig();
        busy = true;
        obs.disconnect();
        try {
          if (cfg) for (const el of pending) if (el && el.isConnected && !el.closest('[data-lei-euro]')) convertTree(el, cfg.info, cfg.settings);
        } finally {
          pending.clear();
          busy = false;
          obs.observe(doc.body, { childList: true, subtree: true, characterData: true });
        }
      }, 150);
    });
    obs.observe(doc.body, { childList: true, subtree: true, characterData: true });
    return { stop() { clearTimeout(timer); obs.disconnect(); } };
  }

  const api = { convertTree, restoreTree, observe };
  root.LeiEuroDom = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
