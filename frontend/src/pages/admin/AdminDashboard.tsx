import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleDollarSignIcon, FolderIcon, PackageIcon, ShoppingCartIcon, TriangleAlertIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, StatCard } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useStore } from '../../context/StoreContext';
import { useAppLocale } from '../../hooks/useAppLocale';
import { orderService, OrderSummaryDto } from '../../services/orderService';
import { formatEGP } from '../../utils/formatCurrency';

const STATUS_ORDER: Array<OrderSummaryDto['status']> = [
  'pending',
  'payment_pending',
  'payment_confirmed',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'rejected',
  'refunded',
];

export function AdminDashboard() {
  const { t } = useTranslation();
  const { formatDate, formatNumber } = useAppLocale();
  const { products, categories } = useStore();
  const [orders, setOrders] = useState<OrderSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        setLoading(true);
        const data = await orderService.getAllOrders();
        if (active) {
          setOrders(data);
        }
      } catch {
        if (active) {
          setOrders([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + order.recognizedRevenue, 0);
    const activeOrders = orders.filter((order) => !['cancelled', 'rejected', 'refunded'].includes(order.status));
    const activeOrderValue = activeOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const averageOrderValue = activeOrders.length > 0 ? activeOrderValue / activeOrders.length : 0;
    const ordersByStatus = STATUS_ORDER.reduce<Record<string, number>>((acc, status) => {
      acc[status] = orders.filter((order) => order.status === status).length;
      return acc;
    }, {});

    const customerIds = new Set(orders.map((order) => order.userId).filter((id): id is number => typeof id === 'number' && id > 0));
    const lowStockProducts = products.filter((product) => (product.stockCount ?? product.stock ?? 0) <= 5);

    return {
      totalRevenue,
      averageOrderValue,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCategories: categories.length,
      ordersByStatus,
      totalCustomers: customerIds.size,
      lowStockProducts,
    };
  }, [categories.length, orders, products]);

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title={t('adminDashboard.totalRevenue')} value={formatEGP(stats.totalRevenue)} icon={<CircleDollarSignIcon className="h-6 w-6" />} />
        <StatCard title={t('adminDashboard.totalOrders')} value={formatNumber(stats.totalOrders)} icon={<ShoppingCartIcon className="h-6 w-6" />} />
        <StatCard title={t('adminDashboard.totalProducts')} value={formatNumber(stats.totalProducts)} icon={<PackageIcon className="h-6 w-6" />} />
        <StatCard title={t('adminDashboard.avgOrderValue')} value={formatEGP(stats.averageOrderValue)} icon={<FolderIcon className="h-6 w-6" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('adminDashboard.storeHealth')}</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('adminDashboard.storeHealthHint')}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('adminDashboard.totalCategories')}</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{formatNumber(stats.totalCategories)}</p>
            </div>
            <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('adminDashboard.totalCustomers')}</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {stats.totalCustomers > 0 ? formatNumber(stats.totalCustomers) : t('adminDashboard.notAvailable')}
              </p>
            </div>
            <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800 sm:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('adminDashboard.ordersByStatus')}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {STATUS_ORDER.map((status) => (
                  <div key={status} className="rounded-xl border border-gray-200 px-3 py-2 text-sm dark:border-gray-800">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={status} />
                      <span className="font-semibold text-gray-900 dark:text-white">{formatNumber(stats.ordersByStatus[status] || 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/admin/products">
              <Button>{t('adminDashboard.manageProducts')}</Button>
            </Link>
            <Link to="/admin/categories">
              <Button variant="outline">{t('adminDashboard.manageCategories')}</Button>
            </Link>
            <Link to="/admin/orders">
              <Button variant="outline">{t('adminDashboard.manageOrders')}</Button>
            </Link>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('adminDashboard.recentOrders')}</h2>
          {loading ? (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{t('adminDashboard.loadingOrders')}</p>
          ) : recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{t('adminDashboard.noOrders')}</p>
          ) : (
            <div className="mt-6 space-y-4">
              {recentOrders.map((order) => (
                <div key={order.orderId} className="rounded-2xl border border-gray-200 p-4 dark:border-gray-800">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{t('adminDashboard.orderIdLabel', { id: order.orderId })}</p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(order.orderDate)} | {t('adminDashboard.itemsCount', { count: order.itemCount })}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={order.status} />
                      <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">{formatEGP(order.totalAmount)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
            <div className="flex items-center gap-2">
              <TriangleAlertIcon className="h-4 w-4 text-amber-500" />
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{t('adminDashboard.lowStockProducts')}</p>
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {stats.lowStockProducts.length > 0
                ? t('adminDashboard.lowStockCount', { count: stats.lowStockProducts.length })
                : t('adminDashboard.noLowStock')}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <UsersIcon className="h-3.5 w-3.5" />
              {t('adminDashboard.customerMetricSource')}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
