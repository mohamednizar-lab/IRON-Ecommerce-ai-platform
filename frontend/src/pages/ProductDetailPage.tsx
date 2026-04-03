import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { MinusIcon, PlusIcon, RotateCcwIcon, ShieldCheckIcon, TruckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ProductGrid } from '../components/product/ProductGrid';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { useStore } from '../context/StoreContext';
import { productService } from '../services/productService';
import { recommendationService } from '../services/recommendationService';
import { Product } from '../types';
import { formatEGP } from '../utils/formatCurrency';
import { PRODUCT_PLACEHOLDER_IMAGE } from '../utils/productPlaceholder';

export function ProductDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();
  const { addItem, isInCart } = useCart();
  const { addNotification } = useNotification();
  const { products } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [usedAiRecommendations, setUsedAiRecommendations] = useState(false);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      try {
        setLoading(true);
        const data = await productService.getProduct(Number(id));
        if (active) {
          setProduct(data);
        }
      } catch {
        if (active) {
          setProduct(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadProduct();
    }

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    const loadRecommendations = async () => {
      if (!product?.id) {
        if (active) {
          setRecommendedProducts([]);
          setUsedAiRecommendations(false);
        }
        return;
      }

      if (active) {
        setRecommendedProducts([]);
        setUsedAiRecommendations(false);
      }

      try {
        const response = await recommendationService.getRecommendations({
          productId: product.id,
          limit: 4,
        });

        if (!active) {
          return;
        }

        if (response.placeholder || !Array.isArray(response.recommendations)) {
          setRecommendedProducts([]);
          setUsedAiRecommendations(false);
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
          const safeProducts = mappedProducts.filter((item): item is Product => item !== null && item.id !== product.id);
          setRecommendedProducts(safeProducts);
          setUsedAiRecommendations(true);
        }
      } catch {
        if (active) {
          setRecommendedProducts([]);
          setUsedAiRecommendations(false);
        }
      }
    };

    loadRecommendations();

    return () => {
      active = false;
    };
  }, [product?.id, products]);

  const fallbackRelatedProducts = useMemo(() => {
    if (!product) return [];
    return products.filter((item) => item.id !== product.id && item.categoryId === product.categoryId).slice(0, 4);
  }, [product, products]);

  const relatedProducts = usedAiRecommendations ? recommendedProducts : fallbackRelatedProducts;

  const handleAddToCart = async () => {
    if (!product) return;

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    try {
      await addItem(product, quantity);
      addNotification(t('notifications.addedToCartTitle'), t('notifications.addedToCartMessage', { name: product.name }), 'success');
    } catch (error: any) {
      addNotification(
        t('notifications.addToCartFailedTitle'),
        error?.response?.data?.message || t('notifications.addToCartFailedMessage'),
        'error'
      );
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    try {
      await addItem(product, quantity);
      navigate('/checkout');
    } catch (error: any) {
      addNotification(
        t('notifications.addToCartFailedTitle'),
        error?.response?.data?.message || t('notifications.addToCartFailedMessage'),
        'error'
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-[2rem] bg-gray-100 dark:bg-gray-900" />
            <div className="space-y-4">
              <div className="h-4 w-24 animate-pulse rounded bg-gray-100 dark:bg-gray-900" />
              <div className="h-10 w-2/3 animate-pulse rounded bg-gray-100 dark:bg-gray-900" />
              <div className="h-6 w-32 animate-pulse rounded bg-gray-100 dark:bg-gray-900" />
              <div className="h-32 animate-pulse rounded bg-gray-100 dark:bg-gray-900" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('productDetail.notFound')}</h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">{t('productDetail.notFoundDescription')}</p>
          <Link to="/marketplace" className="mt-8 inline-block">
            <Button>{t('productDetail.backToMarketplace')}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const images = product.imageUrls?.length > 0 ? product.imageUrls : [PRODUCT_PLACEHOLDER_IMAGE];
  const stock = product.stockCount ?? product.stock ?? 0;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-8 text-sm text-gray-500 dark:text-gray-400">
          <Link to="/" className="hover:text-gray-900 dark:hover:text-white">{t('productDetail.home')}</Link>
          <span className="mx-2">/</span>
          <Link to="/marketplace" className="hover:text-gray-900 dark:hover:text-white">{t('productDetail.marketplace')}</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900 dark:text-white">{product.name}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="overflow-hidden rounded-[2rem] border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
              <img
                src={images[selectedImage] || PRODUCT_PLACEHOLDER_IMAGE}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {images.map((image, index) => (
                <button
                  key={image + index}
                  onClick={() => setSelectedImage(index)}
                  className={`overflow-hidden rounded-2xl border ${
                    index === selectedImage
                      ? 'border-gray-900 dark:border-white'
                      : 'border-gray-200 dark:border-gray-800'
                  }`}
                  aria-label={t('productDetail.selectImage', { index: index + 1 })}
                >
                  <img src={image} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-400">{product.brand || 'IRONA'}</p>
            <h1 className="mt-3 text-4xl font-bold text-gray-900 dark:text-white">{product.name}</h1>
            <div className="mt-4 flex items-center gap-4">
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{formatEGP(product.price || 0)}</p>
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  stock > 0
                    ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                    : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                }`}
              >
                {stock > 0 ? t('productDetail.inStock', { count: stock }) : t('productDetail.outOfStock')}
              </span>
            </div>

            <p className="mt-6 text-base leading-7 text-gray-600 dark:text-gray-400">
              {product.description || t('productDetail.fallbackDescription')}
            </p>

            <div className="mt-8 rounded-[2rem] border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
              {isAdmin ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
                      {t('productDetail.adminPurchaseLabel')}
                    </p>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{t('productDetail.adminPurchaseNotice')}</p>
                  </div>
                  <Button className="w-full sm:w-auto" variant="outline" onClick={() => navigate('/admin')}>
                    {t('productDetail.goToAdminDashboard')}
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">{t('productDetail.quantity')}</p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('productDetail.quantityHelper')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                        className="rounded-xl border border-gray-200 p-2 hover:bg-white dark:border-gray-700 dark:hover:bg-gray-950"
                        aria-label={t('productDetail.decreaseQuantity')}
                      >
                        <MinusIcon className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-lg font-semibold text-gray-900 dark:text-white">{quantity}</span>
                      <button
                        onClick={() => setQuantity((value) => Math.min(stock || value + 1, value + 1))}
                        className="rounded-xl border border-gray-200 p-2 hover:bg-white dark:border-gray-700 dark:hover:bg-gray-950"
                        aria-label={t('productDetail.increaseQuantity')}
                      >
                        <PlusIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button className="flex-1" size="lg" onClick={handleAddToCart} disabled={stock <= 0}>
                      {isInCart(String(product.id)) ? t('productDetail.alreadyInCart') : t('productDetail.addToCart')}
                    </Button>
                    <Button className="flex-1" variant="outline" size="lg" onClick={handleBuyNow} disabled={stock <= 0}>
                      {t('productDetail.buyNow')}
                    </Button>
                  </div>
                </>
              )}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
                <TruckIcon className="h-5 w-5 text-rose-600" />
                <p className="mt-3 font-semibold text-gray-900 dark:text-white">{t('productDetail.fastDeliveryTitle')}</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('productDetail.fastDeliveryDesc')}</p>
              </div>
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
                <ShieldCheckIcon className="h-5 w-5 text-rose-600" />
                <p className="mt-3 font-semibold text-gray-900 dark:text-white">{t('productDetail.secureCheckoutTitle')}</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('productDetail.secureCheckoutDesc')}</p>
              </div>
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
                <RotateCcwIcon className="h-5 w-5 text-rose-600" />
                <p className="mt-3 font-semibold text-gray-900 dark:text-white">{t('productDetail.returnSupportTitle')}</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('productDetail.returnSupportDesc')}</p>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">
                  {usedAiRecommendations ? t('home.recommendationsTitle') : t('productDetail.relatedProducts')}
                </p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {usedAiRecommendations ? t('home.recommendationsHeadline') : t('productDetail.moreFromCategory')}
                </h2>
              </div>
              <Link to="/marketplace" className="text-sm font-semibold text-gray-900 hover:text-rose-600 dark:text-white">
                {t('home.viewFullCatalog')}
              </Link>
            </div>
            <ProductGrid products={relatedProducts} />
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
