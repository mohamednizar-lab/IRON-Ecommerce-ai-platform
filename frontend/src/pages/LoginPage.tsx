import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo =
    typeof location.state === 'object' &&
    location.state !== null &&
    'from' in location.state &&
    typeof (location.state as { from?: unknown }).from === 'string'
      ? (location.state as { from: string }).from
      : '/';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || t('auth.invalidCredentials'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto grid min-h-[calc(100vh-128px)] max-w-[1280px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <section className="rounded-[2rem] bg-gray-900 p-8 text-white dark:bg-white dark:text-gray-900">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-300 dark:text-rose-600">{t('auth.signIn')}</p>
          <h1 className="mt-3 text-4xl font-bold">{t('auth.loginHeadline')}</h1>
          <p className="mt-4 text-sm leading-7 text-gray-300 dark:text-gray-600">{t('auth.loginDescription')}</p>
          <ul className="mt-8 space-y-3 text-sm text-gray-300 dark:text-gray-600">
            <li>{t('auth.loginBenefit1')}</li>
            <li>{t('auth.loginBenefit2')}</li>
            <li>{t('auth.loginBenefit3')}</li>
          </ul>
        </section>

        <section className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('auth.welcomeBack')}</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('auth.signInToContinue')}</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <Input
              label={t('auth.email')}
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
            <Input
              label={t('auth.password')}
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              {t('auth.signIn')}
            </Button>
          </form>

          <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            {t('auth.newHere')}{' '}
            <Link to="/register" className="font-semibold text-gray-900 hover:text-rose-600 dark:text-white">
              {t('auth.createAccount')}
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
