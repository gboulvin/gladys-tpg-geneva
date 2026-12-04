// -----------------------------------------------------------------------------
// Scene actions. Declared in the manifest `scene_actions`, keyed by the same
// `key`; index.js registers each with `gladys.onSceneAction`.
//   - fields arrive resolved (a `source: devices` field is a device external_id);
//   - resolve the declared scalar `outputs`; throwing fails this action only.
// -----------------------------------------------------------------------------

import { findStopCode } from './devices/index.js';
import { getDepartures } from './service.js';
import { MESSAGES } from './i18n.js';

export const SCENE_ACTIONS = {
  // Live read of a stop (optionally filtered on one line) for the scene to use.
  async get_next_departure(gladys, { fields, config }) {
    const stopCode = findStopCode(gladys, config, { external_id: fields.device });
    if (!stopCode) {
      throw new Error(MESSAGES.unknownStop.en);
    }
    const data = await getDepartures(config, stopCode, { force: true });
    const line = String(fields.line ?? '').trim();
    const next = data.departures.find((d) => !line || d.line.toLowerCase() === line.toLowerCase());
    return {
      found: Boolean(next),
      minutes: next ? next.minutes : -1,
      line: next ? next.line : '',
      destination: next ? next.destination : '',
    };
  },
};
