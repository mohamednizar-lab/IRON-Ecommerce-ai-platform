import React from 'react';
import { Link } from 'react-router-dom';
import { CreditCardIcon, ShieldCheckIcon, ShoppingBagIcon, TruckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900">
                <ShoppingBagIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">IRONA</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('footer.brandSubtitle')}</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-6 text-gray-600 dark:text-gray-400">{t('footer.brandDescription')}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                <TruckIcon className="h-5 w-5 text-rose-600" />
                <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">{t('footer.fastDeliveryTitle')}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('footer.fastDeliveryDesc')}</p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                <ShieldCheckIcon className="h-5 w-5 text-rose-600" />
                <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">{t('footer.secureCheckoutTitle')}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('footer.secureCheckoutDesc')}</p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                <CreditCardIcon className="h-5 w-5 text-rose-600" />
                <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">{t('footer.easyReturnsTitle')}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('footer.easyReturnsDesc')}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('footer.shop')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/marketplace" className="hover:text-gray-900 dark:hover:text-white">{t('footer.allProducts')}</Link></li>
              <li><Link to="/marketplace?sort=newest" className="hover:text-gray-900 dark:hover:text-white">{t('footer.newArrivals')}</Link></li>
              <li><Link to="/marketplace" className="hover:text-gray-900 dark:hover:text-white">{t('footer.bags')}</Link></li>
              <li><Link to="/marketplace" className="hover:text-gray-900 dark:hover:text-white">{t('footer.accessories')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('footer.account')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/profile" className="hover:text-gray-900 dark:hover:text-white">{t('footer.myProfile')}</Link></li>
              <li><Link to="/profile?tab=orders" className="hover:text-gray-900 dark:hover:text-white">{t('footer.orderHistory')}</Link></li>
              <li><Link to="/cart" className="hover:text-gray-900 dark:hover:text-white">{t('footer.shoppingCart')}</Link></li>
              <li><Link to="/checkout" className="hover:text-gray-900 dark:hover:text-white">{t('footer.checkout')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('footer.support')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/profile?tab=orders" className="hover:text-gray-900 dark:hover:text-white">{t('footer.trackOrder')}</Link></li>
              <li><span>{t('footer.supportHours')}</span></li>
              <li><Link to="/returns" className="hover:text-gray-900 dark:hover:text-white">{t('footer.returnsPolicy')}</Link></li>
              <li><Link to="/shipping" className="hover:text-gray-900 dark:hover:text-white">{t('footer.shippingInfo')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-gray-200 pt-6 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400 md:flex-row md:items-center md:justify-between">
          <p>{t('footer.copyrightCurrent', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.releaseNotice')}</p>
        </div>
      </div>
    </footer>
  );
}
