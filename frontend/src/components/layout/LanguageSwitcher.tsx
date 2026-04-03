import React from 'react';
import { useTranslation } from 'react-i18next';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar');

  const toggleLanguage = () => {
    const nextLanguage = isArabic ? 'en' : 'ar';
    i18n.changeLanguage(nextLanguage);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
      aria-label={t('header.languageSwitch')}
      title={t('header.languageSwitch')}
    >
      {isArabic ? 'EN' : 'عربي'}
    </button>
  );
}
