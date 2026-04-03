import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRightIcon, MinusIcon, PlusIcon, ShieldCheckIcon, ShoppingBagIcon, TrashIcon, TruckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatEGP } from '../utils/formatCurrency';
import { PRODUCT_PLACEHOLDER_IMAGE } from '../utils/productPlaceholder';

export function CartPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const { items, totalAmount, updateQuantity, removeItem, clearCart } = useCart();
  const shippingCost = totalAmount > 5000 ? 0 : 120;
  const tax = totalAmount * 0.08;
  const grandTotal = totalAmount + shippingCost + tax;

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-900">
            <ShoppingBagIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">{t('cart.adminRestrictedTitle')}</h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">{t('cart.adminRestrictedDescription')}</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/marketplace">
              <Button size="lg">{t('cart.continueShopping')}</Button>
            </Link>
            <Link to="/admin">
              <Button size="lg" variant="outline">{t('cart.goToDashboard')}</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-900">
            <ShoppingBagIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">{t('cart.emptyTitle')}</h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">{t('cart.emptyDescription')}</p>
          <Link to="/marketplace" className="mt-8 inline-block">
            <Button size="lg">{t('cart.continueShopping')}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('cart.pageTag')}</p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{t('cart.reviewOrder')}</h1>
          </div>
          <button onClick={clearCart} className="text-sm font-semibold text-gray-500 hover:text-red-600 dark:text-gray-400">
            {t('cart.clearCart')}
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.cartItemId}
                className="rounded-[2rem] border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex gap-4">
                  <Link
                    to={`/product/${item.product.id}`}
                    className="h-28 w-28 flex-shrink-0 overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800"
                  >
                    <img
                      src={item.product.primaryImageUrl || item.product.imageUrls?.[0] || PRODUCT_PLACEHOLDER_IMAGE}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                          {item.product.brand || 'IRONA'}
                        </p>
                        <Link to={`/product/${item.product.id}`} className="mt-1 block text-lg font-semibold text-gray-900 dark:text-white">
                          {item.product.name}
                        </Link>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{formatEGP(item.product.price || 0)} {t('cart.each')}</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.cartItemId)}
                        className="rounded-xl p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                        aria-label={t('cart.removeItem')}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          className="rounded-xl border border-gray-200 p-2 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-950"
                          aria-label={t('cart.decreaseQty')}
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                        <span className="w-10 text-center text-lg font-semibold text-gray-900 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          className="rounded-xl border border-gray-200 p-2 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-950"
                          aria-label={t('cart.increaseQty')}
                        >
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {formatEGP((item.product.price || 0) * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[2rem] border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('cart.orderSummary')}</h2>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('common.subtotal')}</span>
                  <span>{formatEGP(totalAmount)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('common.shipping')}</span>
                  <span>{shippingCost === 0 ? t('common.free') : formatEGP(shippingCost)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('cart.taxLabel')}</span>
                  <span>{formatEGP(tax)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-lg font-semibold text-gray-900 dark:border-gray-800 dark:text-white">
                  <span>{t('common.total')}</span>
                  <span>{formatEGP(grandTotal)}</span>
                </div>
              </div>

              <Button
                className="mt-6 w-full"
                size="lg"
                rightIcon={<ArrowRightIcon className="h-4 w-4" />}
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate('/login', { state: { from: '/checkout' } });
                    return;
                  }
                  navigate('/checkout');
                }}
              >
                {t('cart.proceedCheckout')}
              </Button>

              <div className="mt-6 space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <ShieldCheckIcon className="h-4 w-4 text-rose-600" />
                  {t('cart.secureCheckoutHint')}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <TruckIcon className="h-4 w-4 text-rose-600" />
                  {t('cart.deliveryTrackingHint')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
