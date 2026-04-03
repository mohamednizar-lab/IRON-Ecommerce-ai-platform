import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ar from './ar.json';

const STORAGE_KEY = 'irona-language';
const normalizeLanguage = (lang: string | null | undefined) => (lang?.toLowerCase().startsWith('ar') ? 'ar' : 'en');
const savedLanguage =
  typeof window !== 'undefined' ? normalizeLanguage(localStorage.getItem(STORAGE_KEY)) : null;
const defaultLanguage = savedLanguage ?? 'en';

const applyDocumentLanguage = (lang: string) => {
  if (typeof document === 'undefined') return;
  const normalizedLanguage = normalizeLanguage(lang);
  document.documentElement.lang = normalizedLanguage;
  document.documentElement.dir = normalizedLanguage === 'ar' ? 'rtl' : 'ltr';
  document.body.classList.toggle('rtl', normalizedLanguage === 'ar');
};

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar }
  },
  supportedLngs: ['en', 'ar'],
  lng: defaultLanguage,
  load: 'languageOnly',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

applyDocumentLanguage(i18n.language);

i18n.on('languageChanged', (lang) => {
  const normalizedLanguage = normalizeLanguage(lang);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, normalizedLanguage);
  }
  applyDocumentLanguage(normalizedLanguage);
});

export default i18n;
