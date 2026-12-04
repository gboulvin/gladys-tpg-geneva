// -----------------------------------------------------------------------------
// Dashboard widgets: declarative contents the core renders itself.
//   get(gladys, { settings, language, units, config }) -> content
//   action(gladys, { actionKey, params, settings, config }) -> toast (optional)
// -----------------------------------------------------------------------------

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getDepartures, describeDeparture } from './service.js';
import { MESSAGES, minutesText } from './i18n.js';

export const NEXT_DEPARTURES_WIDGET = 'next_departures';
const REFRESH_ACTION = 'refresh';
// A `status` component holds 10 rows at most.
const MAX_ROWS = 10;

function colorOf(minutes) {
  if (minutes <= 2) return WIDGET_COLORS.DANGER;
  if (minutes <= 5) return WIDGET_COLORS.WARNING;
  return WIDGET_COLORS.SUCCESS;
}

async function rowOf(config, stopCode) {
  try {
    const { stopName, departures } = await getDepartures(config, stopCode);
    const label = stopName.slice(0, 40);
    const [next] = departures;
    if (!next) {
      return { label, value: MESSAGES.noDeparture, color: WIDGET_COLORS.NEUTRAL };
    }
    const text = minutesText(next.minutes);
    const prefix = describeDeparture(next);
    // Row values hold 40 characters at most.
    const clip = (s) => s.slice(0, 40);
    return {
      label,
      icon: 'bus',
      value: Object.fromEntries(
        Object.entries(text).map(([lang, t]) => [lang, clip(`${prefix} · ${t}`)]),
      ),
      color: colorOf(next.minutes),
    };
  } catch {
    return {
      label: stopCode,
      icon: 'bus',
      value: { en: 'Unavailable', fr: 'Indisponible', de: 'Nicht verfügbar', es: 'No disponible' },
      color: WIDGET_COLORS.DANGER,
    };
  }
}

export const WIDGETS = {
  [NEXT_DEPARTURES_WIDGET]: {
    async get(gladys, { config }) {
      if (!config.api_key || config.stop_codes.length === 0) {
        return {
          ttl_seconds: 300,
          components: [{ type: 'text', text: MESSAGES.notConfigured }],
        };
      }
      const items = await Promise.all(
        config.stop_codes.slice(0, MAX_ROWS).map((code) => rowOf(config, code)),
      );
      return {
        ttl_seconds: 60,
        components: [
          { type: 'status', items },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: REFRESH_ACTION, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await Promise.all(
        config.stop_codes.map((code) => getDepartures(config, code, { force: true })),
      );
      return {
        en: 'Departures refreshed.',
        fr: 'Départs actualisés.',
        de: 'Abfahrten aktualisiert.',
        es: 'Salidas actualizadas.',
      };
    },
  },
};

/** Ask the core to re-pull every widget now (after a config change). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
