(() => {
  window.stopMangatanRenshuuColoring?.();
  if (!globalThis.CSS?.highlights || typeof Highlight !== 'function') return;
  const content = document.getElementById('reader-content');
  if (!content) return;
  const name = 'mangatan-renshuu-unknown';
  const highlight = new Highlight();
  CSS.highlights.set(name, highlight);
  const style = document.createElement('style');
  style.textContent = '::highlight(mangatan-renshuu-unknown) { text-decoration: underline #a566ef 2px; }';
  document.head.append(style);

  let active = true;
  let running = false;
  const queue = [];
  const nodesByParent = new Map();
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || parent.closest('rt,rp,script,style,textarea') ||
        !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(node.data)) continue;
    if (!nodesByParent.has(parent)) nodesByParent.set(parent, []);
    nodesByParent.get(parent).push(node);
  }

  async function drain() {
    if (running) return;
    running = true;
    try {
      while (active && queue.length) {
        const node = queue.shift();
        for (let offset = 0; active && offset < node.length;) {
          let end = Math.min(offset + 720, node.length);
          if (end < node.length && node.data.charCodeAt(end) >= 0xdc00 &&
              node.data.charCodeAt(end) <= 0xdfff) end--;
          const text = node.data.slice(offset, end);
          const words = await window.flutter_inappwebview.callHandler('renshuuColorRanges', text);
          if (!active) return;
          if (node.isConnected && Array.isArray(words)) {
            for (const [start, stop] of words) {
              if (!(start >= 0 && stop > start && stop <= text.length)) continue;
              const range = new Range();
              range.setStart(node, offset + start);
              range.setEnd(node, offset + stop);
              highlight.add(range);
            }
          }
          offset = end;
        }
      }
    } catch (_) {
      // Leave the reader usable if the bridge is unavailable.
    } finally {
      running = false;
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      queue.push(...(nodesByParent.get(entry.target) || []));
      nodesByParent.delete(entry.target);
    }
    void drain();
  });
  for (const parent of nodesByParent.keys()) observer.observe(parent);

  window.stopMangatanRenshuuColoring = () => {
    active = false;
    observer.disconnect();
    CSS.highlights.delete(name);
    style.remove();
  };
})();
