import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError(t('auth.passwordsDoNotMatch'));
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || t('auth.createAccountFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto grid min-h-[calc(100vh-128px)] max-w-[1280px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <section className="rounded-[2rem] bg-gray-900 p-8 text-white dark:bg-white dark:text-gray-900">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-300 dark:text-rose-600">{t('auth.createAccount')}</p>
          <h1 className="mt-3 text-4xl font-bold">{t('auth.registerHeadline')}</h1>
          <p className="mt-4 text-sm leading-7 text-gray-300 dark:text-gray-600">{t('auth.registerDescription')}</p>
          <ul className="mt-8 space-y-3 text-sm text-gray-300 dark:text-gray-600">
            <li>{t('auth.registerBenefit1')}</li>
            <li>{t('auth.registerBenefit2')}</li>
            <li>{t('auth.registerBenefit3')}</li>
          </ul>
        </section>

        <section className="rounded-[2rem] border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('auth.createYourAccount')}</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('auth.registerIntro')}</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label={t('auth.firstName')} value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required />
              <Input label={t('auth.lastName')} value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required />
            </div>
            <Input label={t('auth.email')} type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            <Input label={t('auth.phone')} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
            <Input label={t('auth.password')} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
            <Input
              label={t('auth.confirmPassword')}
              type="password"
              value={form.confirmPassword}
              onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
              required
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              {t('auth.createAccount')}
            </Button>
          </form>

          <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link to="/login" className="font-semibold text-gray-900 hover:text-rose-600 dark:text-white">
              {t('auth.signIn')}
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
