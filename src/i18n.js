// Texts shown by the code, in the four languages of the integration.

export const MESSAGES = {
  notConfigured: {
    en: 'Enter the API key and at least one stop code first.',
    fr: "Renseignez d'abord la clé d'API et au moins un code d'arrêt.",
    de: 'Geben Sie zuerst den API-Schlüssel und mindestens einen Haltestellencode ein.',
    es: 'Introduzca primero la clave de API y al menos un código de parada.',
  },
  noDeparture: {
    en: 'No departure announced.',
    fr: 'Aucun départ annoncé.',
    de: 'Keine Abfahrt angekündigt.',
    es: 'Ninguna salida anunciada.',
  },
  unknownStop: {
    en: 'This stop is not configured.',
    fr: "Cet arrêt n'est pas configuré.",
    de: 'Diese Haltestelle ist nicht konfiguriert.',
    es: 'Esta parada no está configurada.',
  },
};

export const minutesText = (minutes) => ({
  en: `${minutes} min`,
  fr: `${minutes} min`,
  de: `${minutes} Min.`,
  es: `${minutes} min`,
});
