import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { EyeIcon, LoaderIcon, RefreshCcwIcon, SearchIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { orderService, OrderSummaryDto } from '../../services/orderService';
import { useNotification } from '../../context/NotificationContext';
import { useAppLocale } from '../../hooks/useAppLocale';
import { formatEGP } from '../../utils/formatCurrency';

const STATUSES: Array<OrderSummaryDto['status']> = [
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

export function OrderManagement() {
  const { t } = useTranslation();
  const { formatDate, formatDateTime } = useAppLocale();
  const { addNotification } = useNotification();
  const [orders, setOrders] = useState<OrderSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderService.getAllOrders();
      setOrders(data);
    } catch {
      addNotification(t('adminOrders.loadFailedTitle'), t('adminOrders.loadFailedBody'), 'error');
    } finally {
      setLoading(false);
    }
  }, [addNotification, t]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(
    () =>
      orders.filter((order) => {
        const query = searchTerm.toLowerCase();
        const matchesSearch =
          String(order.orderId).includes(searchTerm) ||
          order.status.toLowerCase().includes(query) ||
          String(order.userId || '').includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [orders, searchTerm, statusFilter]
  );

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId);

    try {
      await orderService.updateOrderStatus({ orderId, status: newStatus });
      await fetchOrders();
      addNotification(t('adminOrders.updatedTitle'), t('adminOrders.updatedBody', { id: orderId }), 'success');
    } catch {
      addNotification(t('adminOrders.updateFailedTitle'), t('adminOrders.updateFailedBody'), 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getCancellationReasonLabel = (reason?: string | null) => {
    if (!reason) {
      return '';
    }

    return t(`orderCancellation.reasons.${reason}`, {
      defaultValue: reason.replace(/_/g, ' '),
    });
  };

  const getCancelledByLabel = (cancelledBy?: string | null) => {
    const normalized = String(cancelledBy || '').trim().toLowerCase();
    if (!normalized) {
      return '';
    }

    if (normalized === 'customer') {
      return t('orderCancellation.cancelledBy.customer');
    }

    if (normalized === 'admin') {
      return t('orderCancellation.cancelledBy.admin');
    }

    return cancelledBy ?? '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('adminOrders.title')}</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('adminOrders.subtitle')}</p>
        </div>
        <Button variant="outline" leftIcon={<RefreshCcwIcon className="h-4 w-4" />} onClick={fetchOrders}>
          {t('common.refresh')}
        </Button>
      </div>

      <Card>
        <div className="mb-6 flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t('adminOrders.searchPlaceholder')}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
          >
            <option value="all">{t('adminOrders.allStatuses')}</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{t(`orderStatus.${status}`)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-gray-500 dark:text-gray-400">
            <LoaderIcon className="mr-2 h-5 w-5 animate-spin" />
            {t('adminOrders.loadingOrders')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminOrders.orderId')}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminOrders.date')}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminOrders.items')}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminOrders.total')}</th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminOrders.status')}</th>
                  <th className="px-4 py-3 text-end text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminOrders.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                      {t('adminOrders.noOrders')}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-gray-50 dark:hover:bg-gray-950">
                      <td className="px-4 py-4 font-semibold text-gray-900 dark:text-white">#{order.orderId}</td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{formatDate(order.orderDate)}</td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{order.itemCount}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-gray-900 dark:text-white">{formatEGP(order.totalAmount)}</td>
                      <td className="px-4 py-4 align-top">
                        <div className="space-y-2">
                          <select
                            value={order.status}
                            onChange={(event) => handleStatusChange(order.orderId, event.target.value)}
                            disabled={updatingId === order.orderId}
                            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-gray-900 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
                          >
                            {STATUSES.map((status) => (
                              <option key={status} value={status}>{t(`orderStatus.${status}`)}</option>
                            ))}
                          </select>
                          {order.status === 'cancelled' &&
                            (order.cancellationReason || order.cancelledBy || order.cancelledAt || order.cancellationNote) && (
                              <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
                                {order.cancellationReason && (
                                  <p>
                                    {t('orderCancellation.reasonLabel')}: {getCancellationReasonLabel(order.cancellationReason)}
                                  </p>
                                )}
                                {order.cancelledBy && (
                                  <p>
                                    {t('orderCancellation.cancelledByLabel')}: {getCancelledByLabel(order.cancelledBy)}
                                  </p>
                                )}
                                {order.cancelledAt && (
                                  <p>
                                    {t('orderCancellation.cancelledAtLabel')}: {formatDateTime(order.cancelledAt)}
                                  </p>
                                )}
                                {order.cancellationNote && (
                                  <p>
                                    {t('orderCancellation.noteLabel')}: {order.cancellationNote}
                                  </p>
                                )}
                              </div>
                            )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end">
                          <Link
                            to={`/order/${order.orderId}`}
                            className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                            aria-label={t('adminOrders.viewOrder')}
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
