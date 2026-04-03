import React, { useMemo } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FolderIcon, LayoutDashboardIcon, LogOutIcon, MoonIcon, PackageIcon, ShoppingCartIcon, SunIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useAppLocale } from '../../hooks/useAppLocale';

export function AdminLayout() {
  const { t } = useTranslation();
  const { isRTL } = useAppLocale();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const navItems = useMemo(
    () => [
      { label: t('adminLayout.menu.dashboard'), path: '/admin', icon: LayoutDashboardIcon },
      { label: t('adminLayout.menu.categories'), path: '/admin/categories', icon: FolderIcon },
      { label: t('adminLayout.menu.products'), path: '/admin/products', icon: PackageIcon },
      { label: t('adminLayout.menu.orders'), path: '/admin/orders', icon: ShoppingCartIcon },
    ],
    [t]
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentSection = navItems.find((item) => item.path === location.pathname)?.label || t('adminLayout.admin');

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 lg:flex">
      <aside className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-6">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-900 text-white dark:bg-white dark:text-gray-900">
              <LayoutDashboardIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">IRONA {t('adminLayout.admin')}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('adminLayout.subtitle')}</p>
            </div>
          </Link>
          <button
            onClick={toggleTheme}
            className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label={t('header.toggleTheme')}
          >
            {theme === 'light' ? <MoonIcon className="h-5 w-5" /> : <SunIcon className="h-5 w-5" />}
          </button>
        </div>

        <nav className="px-4 pb-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`mb-2 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 px-6 py-5 dark:border-gray-800">
          <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-950">
            <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-900/20"
          >
            <LogOutIcon className="h-4 w-4" />
            {t('adminLayout.signOut')}
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="border-b border-gray-200 bg-white px-6 py-5 dark:border-gray-800 dark:bg-gray-900">
          <h1 className={`text-2xl font-bold text-gray-900 dark:text-white ${isRTL ? 'text-right' : 'text-left'}`}>{currentSection}</h1>
          <p className={`mt-1 text-sm text-gray-500 dark:text-gray-400 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('adminLayout.description')}
          </p>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
