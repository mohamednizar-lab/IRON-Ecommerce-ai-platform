import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CameraIcon,
  ChevronDownIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  ShoppingBagIcon,
  SunIcon,
  UserIcon,
  XIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useAppLocale } from '../../hooks/useAppLocale';
import { Button } from '../ui/Button';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Header() {
  const { t } = useTranslation();
  const { isRTL } = useAppLocale();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { categories } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  useEffect(() => {
    const search = new URLSearchParams(location.search).get('search') || '';
    setSearchQuery(search);
  }, [location.search]);

  useEffect(() => {
    setShowMobileMenu(false);
    setShowUserMenu(false);
    setShowCategories(false);
  }, [location.pathname, location.search]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();

    if (!trimmed) {
      navigate('/marketplace');
      return;
    }

    navigate(`/marketplace?search=${encodeURIComponent(trimmed)}`);
  };

  const handleLogout = async () => {
    const nextRoute = isAdmin ? '/login' : '/';
    setShowUserMenu(false);
    await logout();
    navigate(nextRoute);
  };

  const primaryCategories = categories.slice(0, 6);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-950/95">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900">
              <ShoppingBagIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">IRONA</p>
              <p className="hidden text-xs text-gray-500 sm:block">{t('header.brandSubtitle')}</p>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="hidden flex-1 md:flex md:justify-center">
            <div className="flex w-full max-w-3xl overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] transition focus-within:border-rose-500 dark:border-gray-800 dark:bg-gray-900 dark:focus-within:border-rose-400">
              <div className="flex flex-1 items-center gap-3 px-4">
                <SearchIcon className="h-4 w-4 text-gray-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={t('header.searchPlaceholder')}
                  className="h-14 w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
                />
              </div>

              <button
                type="button"
                onClick={() => navigate('/visual-search')}
                className="border-l border-gray-200 px-4 text-gray-500 transition hover:bg-rose-50 hover:text-rose-600 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label={t('header.visualSearch')}
                title={t('header.visualSearch')}
              >
                <CameraIcon className="h-4 w-4" />
              </button>

              <button
                type="submit"
                className={`bg-gray-900 px-6 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-white dark:text-gray-900 ${
                  isRTL ? 'border-r dark:border-gray-800 border-gray-200' : 'border-l dark:border-gray-800 border-gray-200'
                }`}
              >
                {t('common.search')}
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label={t('header.toggleTheme')}
              title={t('header.toggleTheme')}
            >
              {theme === 'light' ? <MoonIcon className="h-5 w-5" /> : <SunIcon className="h-5 w-5" />}
            </button>

            {!isAdmin && (
              <Link
                to="/cart"
                className="relative rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label={t('header.shoppingCart')}
              >
                <ShoppingBagIcon className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu((value) => !value)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <span className="hidden text-sm font-medium text-gray-900 md:block dark:text-white">
                    {user?.firstName || user?.name}
                  </span>
                  <ChevronDownIcon className="hidden h-4 w-4 text-gray-400 md:block" />
                </button>

                {showUserMenu && (
                  <div
                    className={`absolute mt-2 w-56 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900 ${
                      isRTL ? 'left-0' : 'right-0'
                    }`}
                  >
                    <div className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
                      <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                    </div>
                    <div className="p-2">
                      {!isAdmin && (
                        <>
                          <Link
                            to="/profile"
                            className="block rounded-xl px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                          >
                            {t('header.myProfile')}
                          </Link>
                          <Link
                            to="/profile?tab=orders"
                            className="block rounded-xl px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                          >
                            {t('header.myOrders')}
                          </Link>
                        </>
                      )}
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="block rounded-xl px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          {t('header.adminDashboard')}
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <LogOutIcon className="h-4 w-4" />
                        {t('header.signOut')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hidden sm:block">
                <Button size="sm">{t('header.signIn')}</Button>
              </Link>
            )}

            <LanguageSwitcher />

            <button
              onClick={() => setShowMobileMenu((value) => !value)}
              className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label={t('header.toggleMenu')}
            >
              {showMobileMenu ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="hidden h-12 items-center justify-between border-t border-gray-100 lg:flex dark:border-gray-900">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-gray-700 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
              {t('header.home')}
            </Link>
            <Link to="/marketplace" className="text-sm font-medium text-gray-700 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
              {t('header.shopAll')}
            </Link>
            <button
              onClick={() => setShowCategories((value) => !value)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            >
              {t('header.categories')}
              <ChevronDownIcon className="h-4 w-4" />
            </button>
            <Link
              to="/marketplace?sort=newest"
              className="text-sm font-medium text-gray-700 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            >
              {t('header.newArrivals')}
            </Link>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('header.trustLine')}</p>
        </div>

        {showCategories && (
          <div className="hidden border-t border-gray-100 py-4 lg:block dark:border-gray-900">
            <div className="grid grid-cols-3 gap-3 xl:grid-cols-6">
              {primaryCategories.map((category) => (
                <Link
                  key={category.id}
                  to={`/marketplace?category=${category.id}`}
                  className="rounded-2xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:border-gray-900 hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:border-white dark:hover:bg-gray-900"
                >
                  <p>{category.name}</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {t('header.itemsCount', { count: category.productCount || 0 })}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {showMobileMenu && (
          <div className="border-t border-gray-100 py-4 lg:hidden dark:border-gray-900">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="flex overflow-hidden rounded-2xl border border-gray-300 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="flex flex-1 items-center gap-3 px-4">
                  <SearchIcon className="h-4 w-4 text-gray-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={t('header.searchCatalog')}
                    className="h-11 w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/visual-search')}
                  className={`px-3 text-gray-500 transition hover:bg-rose-50 hover:text-rose-600 dark:border-gray-800 dark:hover:bg-gray-800 ${
                    isRTL ? 'border-r border-gray-200' : 'border-l border-gray-200'
                  }`}
                  aria-label={t('header.visualSearch')}
                >
                  <CameraIcon className="h-4 w-4" />
                </button>
                <button type="submit" className="bg-gray-900 px-4 text-sm font-semibold text-white dark:bg-white dark:text-gray-900">
                  {t('common.search')}
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <Link to="/" className="block rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
                {t('header.home')}
              </Link>
              <Link to="/marketplace" className="block rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
                {t('header.shopAll')}
              </Link>
              {primaryCategories.map((category) => (
                <Link
                  key={category.id}
                  to={`/marketplace?category=${category.id}`}
                  className="block rounded-xl px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  {category.name}
                </Link>
              ))}
              {!isAuthenticated && (
                <Link to="/login" className="block rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
                  {t('header.signIn')}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
