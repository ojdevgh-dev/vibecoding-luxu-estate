export const i18n = {
  defaultLocale: 'es',
  locales: ['es', 'en', 'fr'],
  localeNames: {
    es: { name: 'Español', flag: 'https://flagcdn.com/w20/es.png' },
    en: { name: 'English', flag: 'https://flagcdn.com/w20/us.png' },
    fr: { name: 'Français', flag: 'https://flagcdn.com/w20/fr.png' }
  }
} as const;

export type Locale = (typeof i18n)['locales'][number];
