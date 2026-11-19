import { defineI18n } from 'fumadocs-core/i18n';

/** Inglês é o idioma principal e fica sem prefixo: /errors/invalid-key, /es/errors/invalid-key. */
export const i18n = defineI18n({
  languages: ['en', 'es', 'pt'],
  defaultLanguage: 'en',
  hideLocale: 'default-locale',
  parser: 'dir',
});

export type Lang = (typeof i18n.languages)[number];
