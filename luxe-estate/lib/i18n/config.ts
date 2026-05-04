export const i18n = {
  defaultLocale: 'es',
  locales: ['es', 'en', 'fr'],
  localeNames: {
    es: { name: 'Español', flag: '🇪🇸' },
    en: { name: 'English', flag: '🇺🇸' },
    fr: { name: 'Français', flag: '🇫🇷' }
  }
} as const;

export type Locale = (typeof i18n)['locales'][number];
