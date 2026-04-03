import React from 'react';
import { BoxIcon, ShieldCheckIcon, TruckIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../context/StoreContext';

interface SidebarProps {
  selectedCategory?: string;
  onCategorySelect?: (categoryId: string | null) => void;
}

export function Sidebar({ selectedCategory, onCategorySelect }: SidebarProps) {
  const { t } = useTranslation();
  const { categories } = useStore();

  return (
    <aside className="hidden w-72 flex-shrink-0 lg:block">
      <div className="sticky top-24 space-y-6">
        <div className="rounded-3xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('sidebar.browseCategories')}</h3>
          <div className="mt-4 space-y-2">
            <button
              onClick={() => onCategorySelect?.(null)}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                !selectedCategory
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
              }`}
            >
              <span>{t('sidebar.allCategories')}</span>
              <span>{categories.length}</span>
            </button>
            {categories.map((category) => {
              const isActive = selectedCategory === String(category.id);

              return (
                <button
                  key={category.id}
                  onClick={() => onCategorySelect?.(isActive ? null : String(category.id))}
                  className={`relative flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                    isActive
                      ? 'text-gray-900 dark:text-white'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-category"
                      className="absolute inset-0 rounded-2xl bg-gray-100 dark:bg-gray-800"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    <BoxIcon className="h-4 w-4" />
                    {category.name}
                  </span>
                  <span className="relative z-10 text-xs text-gray-500 dark:text-gray-400">
                    {category.productCount || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-white p-3 shadow-sm dark:bg-gray-950">
              <ShieldCheckIcon className="h-5 w-5 text-rose-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{t('sidebar.trustTitle')}</h3>
              <ul className="mt-3 space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <TruckIcon className="h-4 w-4 text-rose-600" />
                  {t('sidebar.trustDelivery')}
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheckIcon className="h-4 w-4 text-rose-600" />
                  {t('sidebar.trustCheckout')}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
