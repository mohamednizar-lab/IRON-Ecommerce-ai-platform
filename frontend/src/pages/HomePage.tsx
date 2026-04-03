import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, CreditCardIcon, RotateCcwIcon, ShieldCheckIcon, TruckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ProductGrid } from '../components/product/ProductGrid';
import { Button } from '../components/ui/Button';
import { featureFlags } from '../config/features';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { productService } from '../services/productService';
import { recommendationService } from '../services/recommendationService';
import { Product } from '../types';

export function HomePage() {
  const { t } = useTranslation();
  const { user, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const { categories, products, loading } = useStore();
  const featuredProducts = products.slice(0, 8);
  const newArrivals = [...products].sort((a, b) => b.id - a.id).slice(0, 4);
  const [personalizedProducts, setPersonalizedProducts] = useState<Product[]>([]);
  const [loadingPersonalized, setLoadingPersonalized] = useState(false);
  const categoryHighlights = categories.slice(0, 6);
  const recommendationProducts = useMemo(
    () => products.filter((product) => (product.aiMatchScore ?? 0) >= 80).slice(0, 4),
    [products]
  );
  const showPersonalizedRecommendations = !authLoading && !isAdmin && isAuthenticated;
  const showFallbackRecommendations =
    !showPersonalizedRecommendations &&
    featureFlags.recommendations &&
    recommendationProducts.length > 0;

  useEffect(() => {
    let active = true;

    const loadPersonalizedRecommendations = async () => {
      if (!isAuthenticated || isAdmin || !user?.id) {
        if (active) {
          setPersonalizedProducts([]);
          setLoadingPersonalized(false);
        }
        return;
      }

      try {
        setLoadingPersonalized(true);
        const response = await recommendationService.getRecommendations({
          userId: user.id,
          limit: 4,
        });

        if (!active) {
          return;
        }

        if (response.placeholder || !Array.isArray(response.recommendations) || response.recommendations.length === 0) {
          setPersonalizedProducts([]);
          return;
        }

        const mappedProducts = await Promise.all(
          response.recommendations.map(async (item) => {
            try {
              const existingProduct = products.find((candidate) => candidate.id === item.productId);
              const baseProduct = existingProduct ?? (await productService.getProduct(item.productId));

              return {
                ...baseProduct,
                aiMatchScore: Math.round(item.score * 100),
                aiTags: item.reason ? [item.reason] : [],
              };
            } catch {
              return null;
            }
          })
        );

        if (active) {
          const seenProductIds = new Set<number>();
          const safeProducts = mappedProducts.filter((item): item is Product => {
            if (item === null || seenProductIds.has(item.id)) {
              return false;
            }

            seenProductIds.add(item.id);
            return true;
          });

          setPersonalizedProducts(safeProducts);
        }
      } catch {
        if (active) {
          setPersonalizedProducts([]);
        }
      } finally {
        if (active) {
          setLoadingPersonalized(false);
        }
      }
    };

    loadPersonalizedRecommendations();

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin, products, user?.id]);

  const trustSignals = [
    {
      title: t('home.trust.secureCheckoutTitle'),
      description: t('home.trust.secureCheckoutDesc'),
      icon: ShieldCheckIcon,
    },
    {
      title: t('home.trust.fastDeliveryTitle'),
      description: t('home.trust.fastDeliveryDesc'),
      icon: TruckIcon,
    },
    {
      title: t('home.trust.easyReturnsTitle'),
      description: t('home.trust.easyReturnsDesc'),
      icon: RotateCcwIcon,
    },
    {
      title: t('home.trust.flexiblePaymentTitle'),
      description: t('home.trust.flexiblePaymentDesc'),
      icon: CreditCardIcon,
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main>
        <section className="border-b border-gray-100 bg-[radial-gradient(circle_at_top_left,_rgba(244,63,94,0.10),_transparent_35%),linear-gradient(135deg,#111827,#1f2937_58%,#0f172a)] dark:border-gray-900">
          <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                {t('home.heroBadge')}
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-tight text-white sm:text-5xl">{t('home.heroTitle')}</h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-gray-300">{t('home.heroDescription')}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/marketplace">
                  <Button size="lg">{t('home.shopCatalog')}</Button>
                </Link>
                <Link to="/profile?tab=orders">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                    {t('home.trackOrders')}
                  </Button>
                </Link>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-bold text-white">{products.length}+</p>
                  <p className="mt-1 text-sm text-gray-300">{t('home.productsLive')}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-bold text-white">{categories.length}</p>
                  <p className="mt-1 text-sm text-gray-300">{t('home.categoriesLive')}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-bold text-white">24/7</p>
                  <p className="mt-1 text-sm text-gray-300">{t('home.orderVisibility')}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {categoryHighlights.slice(0, 4).map((category) => (
                <Link
                  key={category.id}
                  to={`/marketplace?category=${category.id}`}
                  className="rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur transition hover:-translate-y-1 hover:bg-white/15"
                >
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-rose-200">{t('home.categoryLabel')}</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white">{category.name}</h2>
                  <p className="mt-2 text-sm text-gray-300">{category.description || t('home.categoryFallback')}</p>
                  <p className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white">
                    {t('home.shopNow')}
                    <ArrowRightIcon className="h-4 w-4" />
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('home.featuredCategories')}</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{t('home.quickDiscovery')}</h2>
            </div>
            <Link to="/marketplace" className="hidden text-sm font-semibold text-gray-900 hover:text-rose-600 md:inline-flex dark:text-white">
              {t('home.viewFullCatalog')}
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
            {categoryHighlights.map((category) => (
              <Link
                key={category.id}
                to={`/marketplace?category=${category.id}`}
                className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
              >
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{category.name}</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('home.productsCount', { count: category.productCount || 0 })}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] border border-gray-200 bg-gray-50 p-8 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('home.featuredProducts')}</p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{t('home.releasePicks')}</h2>
                <p className="mt-3 max-w-2xl text-sm text-gray-600 dark:text-gray-400">{t('home.featuredProductsDescription')}</p>
              </div>
              <Link to="/marketplace">
                <Button variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4" />}>
                  {t('home.browseAllProducts')}
                </Button>
              </Link>
            </div>
            <div className="mt-8">
              <ProductGrid products={featuredProducts} loading={loading} />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2rem] bg-gray-900 p-8 text-white dark:bg-white dark:text-gray-900">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-300 dark:text-rose-600">
                {t('home.newArrivalsTitle')}
              </p>
              <h2 className="mt-3 text-3xl font-bold">{t('home.newArrivalsHeadline')}</h2>
              <p className="mt-4 text-sm leading-7 text-gray-300 dark:text-gray-600">{t('home.newArrivalsDescription')}</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {newArrivals.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <img
                      src={product.primaryImageUrl || product.imageUrls?.[0]}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-gray-500 dark:text-gray-400">{product.brand || 'IRONA'}</p>
                    <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{product.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {showPersonalizedRecommendations && (
          <section className="mx-auto max-w-[1440px] px-4 pb-6 sm:px-6 lg:px-8">
            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">
                    {t('home.personalizedRecommendationsTitle')}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                    {t('home.personalizedRecommendationsHeadline')}
                  </h2>
                </div>
                <Link to="/marketplace" className="hidden text-sm font-semibold text-gray-900 hover:text-rose-600 md:inline-flex dark:text-white">
                  {t('home.viewFullCatalog')}
                </Link>
              </div>

              <div className="mt-6">
                {loadingPersonalized ? (
                  <ProductGrid products={[]} loading />
                ) : personalizedProducts.length > 0 ? (
                  <ProductGrid products={personalizedProducts} loading={false} />
                ) : (
                  <div className="rounded-[2rem] border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-950">
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {t('home.personalizedRecommendationsEmptyTitle')}
                    </p>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      {t('home.personalizedRecommendationsEmptyMessage')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {!showPersonalizedRecommendations && showFallbackRecommendations && (
          <section className="mx-auto max-w-[1440px] px-4 pb-6 sm:px-6 lg:px-8">
            <div className="rounded-[2rem] border border-gray-200 bg-white p-8 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('home.recommendationsTitle')}</p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{t('home.recommendationsHeadline')}</h2>
                </div>
              </div>

              <div className="mt-6">
                <ProductGrid products={recommendationProducts} loading={false} />
              </div>
            </div>
          </section>
        )}

        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {trustSignals.map((signal) => {
              const Icon = signal.icon;

              return (
                <div
                  key={signal.title}
                  className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-900/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{signal.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">{signal.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
