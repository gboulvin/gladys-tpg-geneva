// -----------------------------------------------------------------------------
// Device type: STOP. One device per tpg stop code the user configured.
// Read-only sensors refreshed by polling, plus the `departure_soon` scene
// trigger. The external id is built from the stop code, which tpg never
// changes: it is the stable platform id.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { describeDeparture, getDepartures } from '../service.js';

export const DEVICE_TYPE = 'stop';
export const DEPARTURE_SOON_TRIGGER = 'departure_soon';
export const SCENE_TRIGGERS = [DEPARTURE_SOON_TRIGGER];

const logger = createLogger({ name: DEVICE_TYPE });

// Feature keys, kept in one place so discovery and polling always agree.
const FEATURE = { NEXT: 'next_minutes', FOLLOWING: 'following_minutes', LINE: 'next_line' };

// Departures already announced to the scenes, per stop: an imminent departure
// is seen by several polls but must trigger once.
const announced = new Map();

export function deviceExternalId(gladys, stopCode) {
  return gladys.externalIds(DEVICE_TYPE, stopCode).device;
}

/**
 * Discovery payload of a stop. `stopName` is optional (looked up from the
 * API when possible), the device is named after the code otherwise.
 */
export function buildDevice(gladys, stopCode, stopName) {
  const ids = gladys.externalIds(DEVICE_TYPE, stopCode);
  const minutes = (name, key) => ({
    name,
    external_id: ids.feature(key),
    category: DEVICE_FEATURE_CATEGORIES.DURATION,
    type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
    unit: DEVICE_FEATURE_UNITS.MINUTES,
    min: 0,
    max: 1440,
    read_only: true,
    has_feedback: false,
    keep_history: false,
  });
  return {
    name: stopName ? `tpg ${stopName} (${stopCode})` : `tpg ${stopCode}`,
    external_id: ids.device,
    // Gladys polls once a minute at most; the user's slower interval is
    // applied by the poller (createPoller in ./index.js).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      minutes('Next departure', FEATURE.NEXT),
      minutes('Following departure', FEATURE.FOLLOWING),
      {
        name: 'Next line',
        external_id: ids.feature(FEATURE.LINE),
        category: DEVICE_FEATURE_CATEGORIES.TEXT,
        type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
        min: 0,
        max: 0,
        read_only: true,
        has_feedback: false,
        keep_history: false,
      },
    ],
  };
}

/** Fire `departure_soon` once per imminent departure. */
async function announceImminent(gladys, config, stopCode, data) {
  const [next] = data.departures;
  if (!next || next.minutes > config.alert_minutes) {
    return;
  }
  const key = next.id || `${next.line}-${next.destination}`;
  const seen = announced.get(stopCode) ?? new Set();
  if (seen.has(key)) {
    return;
  }
  seen.add(key);
  // Keep the memory bounded on a busy stop.
  if (seen.size > 50) {
    seen.delete(seen.values().next().value);
  }
  announced.set(stopCode, seen);
  await gladys.publishSceneEvent(DEPARTURE_SOON_TRIGGER, {
    device: deviceExternalId(gladys, stopCode),
    stop: data.stopName,
    line: next.line,
    destination: next.destination,
    minutes: next.minutes,
  });
}

/** Read a stop and publish its states (and the scene event if due). */
export async function onPoll(gladys, config, stopCode) {
  const ids = gladys.externalIds(DEVICE_TYPE, stopCode);
  const data = await getDepartures(config, stopCode, { force: true });
  const [next, following] = data.departures;
  logger.info(`Stop ${stopCode}: ${data.departures.length} departure(s)`);
  const states = [];
  if (next) {
    states.push(
      { device_feature_external_id: ids.feature(FEATURE.NEXT), state: next.minutes },
      { device_feature_external_id: ids.feature(FEATURE.LINE), text: describeDeparture(next) },
    );
  }
  if (following) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.FOLLOWING),
      state: following.minutes,
    });
  }
  if (states.length > 0) {
    await gladys.publishStates(states);
  }
  await announceImminent(gladys, config, stopCode, data);
}

/** Test helper: forget the announced departures. */
export function resetAnnounced() {
  announced.clear();
}
