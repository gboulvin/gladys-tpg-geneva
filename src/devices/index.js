// -----------------------------------------------------------------------------
// Device registry: one `stop` device per configured stop code, plus the
// dispatch helpers used by index.js.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES, createLogger } from '@gladysassistant/integration-sdk';
import { getDepartures } from '../service.js';
import { SCENE_TRIGGERS, buildDevice, deviceExternalId, onPoll } from './stop.js';

const logger = createLogger({ name: 'devices' });

// Every scene trigger key the code fires: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [...SCENE_TRIGGERS];

/**
 * Discovery payload (all configured stops). The stop name comes from the API
 * when reachable; a failure falls back to the bare code so the discovery
 * never depends on the network.
 */
export async function buildDiscoveredDevices(gladys, config) {
  return Promise.all(
    config.stop_codes.map(async (stopCode) => {
      let stopName;
      try {
        stopName = (await getDepartures(config, stopCode)).stopName;
      } catch (err) {
        logger.warn(`Stop name of ${stopCode} unavailable: ${err.message}`);
      }
      return buildDevice(gladys, stopCode, stopName);
    }),
  );
}

/** The configured stop code owning a device, from its external_id. */
export function findStopCode(gladys, config, device) {
  return config.stop_codes.find((code) => deviceExternalId(gladys, code) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read the stop at the refresh interval the
 * user chose (`poll_frequency`, seconds). Resolves `true` when read, `false`
 * when skipped. A read that throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const stopCode = findStopCode(gladys, config, device);
    if (!stopCode) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(stopCode);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await onPoll(gladys, config, stopCode);
    lastReads.set(stopCode, now);
    return true;
  };
}
