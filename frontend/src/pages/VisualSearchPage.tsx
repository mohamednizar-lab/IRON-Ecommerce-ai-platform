import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SparklesIcon, ArrowLeftIcon, CameraIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { VisualSearchUpload } from '../components/ai/VisualSearchUpload';
import { featureFlags } from '../config/features';
import { imageProcessing } from '../services/imageProcessing';
import { visualSearchService } from '../services/visualSearchService';

type SearchState = 'idle' | 'processing' | 'unavailable';

export function VisualSearchPage() {
  const { t } = useTranslation();
  const [state, setState] = useState<SearchState>('idle');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleSearch = async (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);

    setState('processing');

    try {
      await imageProcessing.resizePreview(file);

      if (!featureFlags.visualSearch) {
        setState('unavailable');
        return;
      }

      await visualSearchService.searchByImage(file);

      // The backend contract is now wired, but results stay in placeholder mode until matching is implemented.
      setState('unavailable');
    } catch {
      setState('unavailable');
    }
  };

  const handleReset = () => {
    setState('idle');
    setUploadedImage(null);
  };

  const isProcessing = state === 'processing';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-rose-100 px-4 py-2 text-sm font-medium text-rose-600 dark:bg-rose-900/30">
            <SparklesIcon className="h-4 w-4" />
            {t('visualSearch.badge')}
          </div>
          <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">{t('visualSearch.title')}</h1>
          <p className="mx-auto max-w-2xl text-lg text-gray-500 dark:text-gray-400">{t('visualSearch.description')}</p>
        </div>

        {state === 'idle' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <VisualSearchUpload onSearch={handleSearch} isProcessing={isProcessing} />

            <div className="mt-16">
              <h2 className="mb-8 text-center text-xl font-semibold text-gray-900 dark:text-white">{t('visualSearch.howItWorks')}</h2>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30">
                    <span className="font-bold text-rose-600">01</span>
                  </div>
                  <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">{t('visualSearch.steps.uploadTitle')}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t('visualSearch.steps.uploadDescription')}</p>
                </div>
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30">
                    <span className="font-bold text-rose-600">02</span>
                  </div>
                  <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">{t('visualSearch.steps.analysisTitle')}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t('visualSearch.steps.analysisDescription')}</p>
                </div>
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30">
                    <span className="font-bold text-rose-600">03</span>
                  </div>
                  <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">{t('visualSearch.steps.resultsTitle')}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t('visualSearch.steps.resultsDescription')}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {state !== 'idle' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-8 flex items-center justify-between">
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-rose-600 dark:text-gray-400"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                {t('visualSearch.newSearch')}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <div className="sticky top-24">
                  <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">{t('visualSearch.yourImage')}</h3>
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                    {uploadedImage ? (
                      <img src={uploadedImage} alt={t('visualSearch.uploadedImageAlt')} className="aspect-square w-full object-contain" />
                    ) : (
                      <div className="flex aspect-square items-center justify-center text-gray-400">
                        <CameraIcon className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 dark:border-gray-700 dark:bg-gray-900">
                  <div className="flex items-center gap-2 text-rose-600">
                    <SparklesIcon className="h-5 w-5" />
                    <p className="font-semibold">{t('visualSearch.comingSoonTitle')}</p>
                  </div>
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">{t('visualSearch.comingSoonDescription')}</p>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{t('visualSearch.comingSoonHint')}</p>
                  <div className="mt-6">
                    <Link
                      to="/marketplace"
                      className="inline-flex rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-gray-900"
                    >
                      {t('visualSearch.backToShopping')}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
