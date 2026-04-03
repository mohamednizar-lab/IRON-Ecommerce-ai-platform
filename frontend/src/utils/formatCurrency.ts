const readLocale = () => {
  if (typeof document === 'undefined') {
    return 'en-US';
  }

  return document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US';
};

export const formatEGP = (amount: number, locale = readLocale()) =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 2,
  }).format(amount);
