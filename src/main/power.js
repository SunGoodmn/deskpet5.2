// Cross-platform OS power & lock-screen watcher (macOS, Windows, Linux).
// Suspends background simulation on system sleep/screen-lock and enables eco cadence on battery.
const { powerMonitor } = require('electron');

function createPowerWatcher(onChange) {
  let suspended = false;
  let onBattery = false;

  try {
    if (powerMonitor && typeof powerMonitor.isOnBatteryPower === 'function') {
      onBattery = !!powerMonitor.isOnBatteryPower();
    }
  } catch {}

  const emit = () => {
    if (onChange) onChange({ suspended, onBattery });
  };

  const handlers = {
    suspend: () => { suspended = true; emit(); },
    resume: () => { suspended = false; emit(); },
    'lock-screen': () => { suspended = true; emit(); },
    'unlock-screen': () => { suspended = false; emit(); },
    'on-battery': () => { onBattery = true; emit(); },
    'on-ac': () => { onBattery = false; emit(); },
  };

  if (powerMonitor && typeof powerMonitor.on === 'function') {
    for (const [evt, fn] of Object.entries(handlers)) {
      powerMonitor.on(evt, fn);
    }
  }

  return {
    getState: () => ({ suspended, onBattery }),
    dispose() {
      if (powerMonitor && typeof powerMonitor.removeListener === 'function') {
        for (const [evt, fn] of Object.entries(handlers)) {
          powerMonitor.removeListener(evt, fn);
        }
      }
    },
  };
}

module.exports = { createPowerWatcher };
