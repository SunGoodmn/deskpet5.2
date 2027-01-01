// Unified cross-platform render budget & compositor layer manager (macOS / Windows / Linux).
// Single source of truth for DPR caps, frame pacing, and hiding empty GPU layers.
const RenderBudget = (() => {
  const MAX_DPR = 1.0;
  const FRAME_INTERVAL_MS = 48;    // ~20fps hand-drawn animation ceiling
  const CALM_FIELD_INTERVAL = 1 / 8; // 8fps gentle background grass sway

  function dpr() {
    const raw = typeof devicePixelRatio !== 'undefined' && devicePixelRatio ? devicePixelRatio : 1;
    return Math.min(raw, MAX_DPR);
  }

  function syncCanvasBuffer(canvas, needed, width, height) {
    if (!canvas) return false;
    if (!needed) {
      if (canvas.width !== 1 || canvas.height !== 1) {
        canvas.width = 1;
        canvas.height = 1;
      }
      if (canvas.style && canvas.style.display !== 'none') {
        canvas.style.display = 'none';
      }
      return false;
    }
    const w = Math.max(1, Math.ceil(width));
    const h = Math.max(1, Math.ceil(height));
    let resized = false;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      resized = true;
    }
    if (canvas.style && canvas.style.display !== '') {
      canvas.style.display = '';
    }
    return resized;
  }

  function hasNonEmptyChildren(getEl, ids) {
    for (const id of ids) {
      const el = getEl(id);
      if (!el) continue;
      if (el.style && el.style.display === 'none') continue;
      if (el.firstChild || (el.innerHTML && el.innerHTML.length > 0)) return true;
    }
    return false;
  }

  function syncSvgLayers(getEl, layerGroups) {
    for (const [svgId, childIds] of Object.entries(layerGroups)) {
      const svg = getEl(svgId);
      if (!svg || !svg.style) continue;
      const active = hasNonEmptyChildren(getEl, childIds);
      const nextDisplay = active ? '' : 'none';
      if (svg.style.display !== nextDisplay) svg.style.display = nextDisplay;
    }
  }

  return {
    MAX_DPR,
    FRAME_INTERVAL_MS,
    CALM_FIELD_INTERVAL,
    dpr,
    syncCanvasBuffer,
    syncSvgLayers,
  };
})();

if (typeof module !== 'undefined') module.exports = RenderBudget;
