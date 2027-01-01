// View-layer performance utilities: SVG/DOM diff caching and on-demand rAF scheduler.
const ViewPerf = (() => {
  function createDomDiff(getEl) {
    const htmlCache = new Map();
    const attrCache = new Map();
    const styleCache = new Map();

    function setHtml(id, html) {
      const next = html == null ? '' : String(html);
      if (htmlCache.get(id) === next) return false;
      const el = getEl(id);
      if (!el) return false;
      el.innerHTML = next;
      htmlCache.set(id, next);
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

    return { setHtml, setAttr, setStyle };
  }

  function createFrameScheduler(step, opts = {}) {
    const minIntervalMs = opts.minIntervalMs ?? 31;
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
      const dt = lastRun ? Math.min(0.05, Math.max(0, (now - lastRun) / 1000)) : 1 / 60;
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

  return { createDomDiff, createFrameScheduler };
})();

if (typeof module !== 'undefined') module.exports = ViewPerf;
