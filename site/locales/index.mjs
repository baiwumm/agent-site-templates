import en from './en.mjs';
import zh from './zh.mjs';

// The default locale is the one served from the site root (route '').
export const locales = [zh, en];
export const defaultLocale = locales.find((locale) => locale.route === '') ?? locales[0];
