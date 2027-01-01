// View-layer performance utilities:
// - SVG/DOM diff caching with in-place transform updates (avoids 6.6KB SVG re-parsing on motion)
// - Pose signature cache (avoids redundant 18x innerHTML crow redraws)
// - On-demand rAF frame scheduler that stops completely when idle
const ViewPerf = (() => {
  const TRANSFORM_WRAP_RE = /^<g transform="([^"]*)">([\s\S]*)<\/g>$/;

  function createDomDiff(getEl) {
    const htmlCache = new Map();
    const innerCache = new Map();
    const attrCache = new Map();
    const styleCache = new Map();

    function setHtml(id, html) {
      const next = html == null ? '' : String(html);
      if (htmlCache.get(id) === next) return false;
      const el = getEl(id);
      if (!el) return false;
      el.innerHTML = next;
      htmlCache.set(id, next);
      innerCache.delete(id);
      return true;
    }

    // Fast path for wrapped <g transform="...">...</g> payloads (e.g. snail SVG):
    // when inner geometry is unchanged and only transform moved, mutate the attribute in place.
    function setSvgTransformGroup(id, html) {
      const next = html == null ? '' : String(html);
      if (htmlCache.get(id) === next) return false;
      const el = getEl(id);
      if (!el) return false;

      const match = TRANSFORM_WRAP_RE.exec(next);
      if (match) {
        const [, tf, inner] = match;
        if (innerCache.get(id) === inner && el.firstChild && typeof el.firstChild.setAttribute === 'function') {
          el.firstChild.setAttribute('transform', tf);
          htmlCache.set(id, next);
          return true;
        }
        el.innerHTML = next;
        htmlCache.set(id, next);
        innerCache.set(id, inner);
        return true;
      }

      el.innerHTML = next;
      htmlCache.set(id, next);
      innerCache.delete(id);
      return true;
    }

    function setAttr(id, name, value) {
      const key = `${id}\0${name}`;
      const next = value == null ? '' : String(value);
      if (attrCache.get(key) === next) return false;
      const el = getEl(id);
      if (!el) return false;
      el.setAttribute(name, next);
      attrCache.set(key, next);
      return true;
    }

    function setStyle(id, prop, value) {
      const key = `${id}\0${prop}`;
      const next = value == null ? '' : String(value);
      if (styleCache.get(key) === next) return false;
      const el = getEl(id);
      if (!el) return false;
      el.style[prop] = next;
      styleCache.set(key, next);
      return true;
    }

    return { setHtml, setSvgTransformGroup, setAttr, setStyle };
  }

  function createKeyCache() {
    const cache = new Map();
    function changed(key, value) {
      const sig = typeof value === 'string' ? value : JSON.stringify(value);
      if (cache.get(key) === sig) return false;
      cache.set(key, sig);
      return true;
    }
    return { changed };
  }

  function createFrameScheduler(step, opts = {}) {
    const minIntervalMs = opts.minIntervalMs ?? 48;
    const raf = opts.raf || (fn => requestAnimationFrame(fn));
    const nowFn = opts.now || (() => performance.now());
    let scheduled = false;
    let lastRun = 0;

    function tick(ts) {
      scheduled = false;
      const now = ts || nowFn();
      if (lastRun && now - lastRun < minIntervalMs) {
        wake();
        return;
      }
      const dt = lastRun ? Math.min(0.05, Math.max(0, (now - lastRun) / 1000)) : 1 / 30;
      lastRun = now;
      const keepAlive = step(dt, now);
      if (keepAlive) wake();
      else lastRun = 0;
    }

    function wake() {
      if (scheduled) return;
      scheduled = true;
      raf(tick);
    }

    return { wake, isScheduled: () => scheduled };
  }

  return { createDomDiff, createKeyCache, createFrameScheduler };
})();

if (typeof module !== 'undefined') module.exports = ViewPerf;
