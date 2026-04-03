import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftIcon, CheckCircleIcon, ClockIcon, MapPinIcon, PackageIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useAppLocale } from '../hooks/useAppLocale';
import { orderService, OrderDetailsDto } from '../services/orderService';
import { formatEGP } from '../utils/formatCurrency';

const codTimelineSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const;
const cardTimelineSteps = ['payment_pending', 'payment_confirmed', 'processing', 'shipped', 'delivered'] as const;

const isCardPayment = (paymentMethod: string) => {
  const normalized = paymentMethod.trim().toLowerCase();
  return normalized.includes('visa') || normalized.includes('card') || normalized.includes('prepaid');
};

export function OrderTrackingPage() {
  const { t } = useTranslation();
  const { formatDate, formatDateTime } = useAppLocale();
  const { user } = useAuth();
  const { id } = useParams();
  const [order, setOrder] = useState<OrderDetailsDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadOrder = async () => {
      try {
        setLoading(true);
        const data = await orderService.getOrderById(Number(id));
        if (active) {
          setOrder(data);
        }
      } catch {
        if (active) {
          setOrder(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadOrder();
    }

    return () => {
      active = false;
    };
  }, [id]);

  const timeline = useMemo(() => {
    if (!order) return [];

    const timelineSteps = isCardPayment(order.paymentMethod) ? cardTimelineSteps : codTimelineSteps;
    const terminatedStatus = ['cancelled', 'rejected'].includes(order.status);
    const refundedStatus = order.status === 'refunded';
    const currentIndex = timelineSteps.indexOf(order.status as (typeof timelineSteps)[number]);
    const completedIndex = refundedStatus
      ? timelineSteps.length - 1
      : currentIndex >= 0
        ? currentIndex
        : 0;

    return timelineSteps.map((step, index) => ({
      step,
      completed: !terminatedStatus && index <= completedIndex,
      timestamp:
        index === 0
          ? order.orderDate
          : step === 'shipped' || step === 'delivered'
            ? order.shippingDate || undefined
            : undefined,
    }));
  }, [order]);

  const backLink = user?.role === 'Admin' ? '/admin/orders' : '/profile?tab=orders';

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

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[1100px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-[2rem] bg-gray-100 dark:bg-gray-900" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('orderTracking.notFound')}</h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">{t('orderTracking.notFoundDescription')}</p>
          <Link to={backLink} className="mt-8 inline-block">
            <Button>{t('orderTracking.backToOrders')}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:px-8">
        <Link to={backLink} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
          <ArrowLeftIcon className="h-4 w-4" />
          {t('orderTracking.backToOrders')}
        </Link>

        <div className="mt-6 rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('orderTracking.orderNumber', { id: order.orderId })}</h1>
                <StatusBadge status={order.status} />
              </div>
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                {t('orderTracking.placedOn', { date: formatDate(order.orderDate) })}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 px-4 py-3 text-sm dark:bg-gray-950">
              <p className="text-gray-500 dark:text-gray-400">{t('orderTracking.paymentMethod')}</p>
              <p className="mt-1 font-semibold text-gray-900 dark:text-white">{order.paymentMethod}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div className="space-y-8">
            <section className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('orderTracking.orderProgress')}</h2>
              <div className="mt-6 space-y-5">
                {timeline.map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                        item.completed
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-gray-100 text-gray-400 dark:bg-gray-800'
                      }`}
                    >
                      {item.completed ? <CheckCircleIcon className="h-5 w-5" /> : <ClockIcon className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="font-semibold capitalize text-gray-900 dark:text-white">{t(`orderStatus.${item.step}`)}</p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {item.timestamp ? formatDateTime(item.timestamp) : t('orderTracking.pendingUpdate')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('orderTracking.itemsInOrder')}</h2>
              <div className="mt-6 space-y-4">
                {order.items.map((item) => (
                  <div key={`${item.productId}-${item.productName}`} className="flex gap-4">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-cover" />
                      ) : (
                        <PackageIcon className="h-6 w-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white">{item.productName}</p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {t('orderTracking.itemQtyPrice', { quantity: item.quantity, price: formatEGP(item.unitPrice) })}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatEGP(item.subtotal)}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-3">
                <MapPinIcon className="h-5 w-5 text-rose-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('orderTracking.shippingAddress')}</h2>
              </div>
              {order.shippingAddress ? (
                <div className="mt-5 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <p className="font-semibold text-gray-900 dark:text-white">{order.shippingAddress.fullName}</p>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <p>{order.shippingAddress.phone}</p>
                  <p>{order.shippingAddress.email}</p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{t('orderTracking.noShippingSnapshot')}</p>
              )}
            </section>

            <section className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('orderTracking.summary')}</h2>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('orderTracking.totalAmount')}</span>
                  <span>{formatEGP(order.totalAmount)}</span>
                </div>
                {order.status === 'cancelled' &&
                  (order.cancellationReason || order.cancelledBy || order.cancelledAt || order.cancellationNote) && (
                    <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
                      <p className="font-semibold">{t('orderCancellation.summaryTitle')}</p>
                      <div className="mt-2 space-y-1">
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
                    </div>
                  )}
                {order.notes && (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400">
                    <p className="font-semibold text-gray-900 dark:text-white">{t('orderTracking.orderNotes')}</p>
                    <p className="mt-2">{order.notes}</p>
                  </div>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
