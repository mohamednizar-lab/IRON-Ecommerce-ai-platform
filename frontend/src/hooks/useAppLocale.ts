import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const toDate = (value: Date | string | number) => (value instanceof Date ? value : new Date(value));

export function useAppLocale() {
  const { i18n } = useTranslation();
  const isArabic = (i18n.resolvedLanguage ?? i18n.language).startsWith('ar');
  const locale = isArabic ? 'ar-EG' : 'en-US';
  const isRTL = i18n.dir() === 'rtl';

  const numberFormatter = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const formatNumber = (value: number) => numberFormatter.format(value);
  const formatDate = (value: Date | string | number, options?: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options).format(toDate(value));
  const formatDateTime = (value: Date | string | number, options?: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', ...options }).format(toDate(value));

  return {
    isRTL,
    locale,
    isArabic,
    formatNumber,
    formatDate,
    formatDateTime,
  };
}
