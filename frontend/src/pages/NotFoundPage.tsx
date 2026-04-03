import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <h1 className="text-9xl font-bold text-rose-600 opacity-20">404</h1>
      <div className="absolute text-center">
        <h2 className="mb-4 text-3xl font-bold text-gray-900 dark:text-white">{t('notFound.title')}</h2>
        <p className="mb-8 max-w-md text-gray-500 dark:text-gray-400">{t('notFound.description')}</p>
        <Link to="/">
          <Button size="lg">{t('notFound.backHome')}</Button>
        </Link>
      </div>
    </div>
  );
}
