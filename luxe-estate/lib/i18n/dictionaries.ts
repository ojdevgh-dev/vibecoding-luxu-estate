import type { Locale } from './config';

const dictionaries = {
  en: () => import('../../locales/en.json').then((module) => module.default),
  es: () => import('../../locales/es.json').then((module) => module.default),
  fr: () => import('../../locales/fr.json').then((module) => module.default),
};

export const getDictionary = async (locale: Locale) => {
  if (!dictionaries[locale]) {
    return dictionaries['es']();
  }
  return dictionaries[locale]();
};

export type Dictionary = typeof import('../../locales/es.json');
