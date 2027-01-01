// Adaptive tick interval policy for the main-process simulation clock.
// Keeps interaction crisp (30fps) while relaxing wakeups when cursor is idle or pet is resting.

const ACTIVE_MS = 33;      // ~30fps when user is interacting or cursor moved recently
const CALM_IDLE_MS = 50;   // ~20fps when cursor has been stationary for >= 3s
const REST_HIDDEN_MS = 200; // 5fps when resting or hidden
const IDLE_THRESHOLD_MS = 3000;

function computeTickInterval({ rest, hidden, idleMs }) {
  if (rest || hidden) return REST_HIDDEN_MS;
  if (idleMs >= IDLE_THRESHOLD_MS) return CALM_IDLE_MS;
  return ACTIVE_MS;
}

function createCursorIdleTracker(nowFn = () => Date.now()) {
  let lastX = null;
  let lastY = null;
  let lastMoveAt = nowFn();

  function sample(x, y) {
    const now = nowFn();
    if (x !== lastX || y !== lastY) {
      lastX = x;
      lastY = y;
      lastMoveAt = now;
      return 0;
    }
    return now - lastMoveAt;
  }

  return { sample };
}

module.exports = {
  ACTIVE_MS,
  CALM_IDLE_MS,
  REST_HIDDEN_MS,
  IDLE_THRESHOLD_MS,
  computeTickInterval,
  createCursorIdleTracker,
};
