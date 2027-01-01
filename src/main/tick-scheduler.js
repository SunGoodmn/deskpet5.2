// Adaptive cross-platform tick interval policy for the main-process simulation clock.
// Balances responsive interaction with minimal CPU/battery wakeups on macOS, Windows, and Linux.

const ACTIVE_MS = 40;           // 25fps when user is interacting on AC power
const CALM_IDLE_MS = 66;        // 15fps when cursor is stationary >= 3s on AC power
const BATTERY_ACTIVE_MS = 50;   // 20fps when active on laptop battery
const BATTERY_IDLE_MS = 100;    // 10fps when stationary on laptop battery
const REST_HIDDEN_MS = 250;     // 4fps when resting or hidden
const IDLE_THRESHOLD_MS = 3000;

function computeTickInterval({ rest, hidden, idleMs, onBattery = false, suspended = false }) {
  if (suspended) return null;
  if (rest || hidden) return REST_HIDDEN_MS;
  if (onBattery) {
    return idleMs >= IDLE_THRESHOLD_MS ? BATTERY_IDLE_MS : BATTERY_ACTIVE_MS;
  }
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
  BATTERY_ACTIVE_MS,
  BATTERY_IDLE_MS,
  REST_HIDDEN_MS,
  IDLE_THRESHOLD_MS,
  computeTickInterval,
  createCursorIdleTracker,
};
