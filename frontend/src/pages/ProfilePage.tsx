import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRoundIcon, PackageIcon, UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useAppLocale } from '../hooks/useAppLocale';
import {
  CUSTOMER_CANCELLATION_REASONS,
  OrderCancellationReason,
  orderService,
  OrderSummaryDto,
  isOrderCancellable,
} from '../services/orderService';
import { profileService } from '../services/profileService';
import { formatEGP } from '../utils/formatCurrency';

type TabId = 'profile' | 'orders' | 'security';

export function ProfilePage() {
  const { t } = useTranslation();
  const { formatDate, formatDateTime } = useAppLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [activeTab, setActiveTab] = useState<TabId>((searchParams.get('tab') as TabId) || 'profile');
  const [profileLoading, setProfileLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orders, setOrders] = useState<OrderSummaryDto[]>([]);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [cancelTarget, setCancelTarget] = useState<OrderSummaryDto | null>(null);
  const [cancelReason, setCancelReason] = useState<OrderCancellationReason>('changed_my_mind');
  const [cancelNote, setCancelNote] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    setSearchParams({ tab: activeTab });
  }, [activeTab, setSearchParams]);

  const loadOrders = useCallback(async () => {
    try {
      setOrdersLoading(true);
      const response = await orderService.getMyOrders();
      setOrders(response);
    } catch {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        const profile = await profileService.getProfile();
        if (!active) return;
        setProfileForm({
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',
          email: profile.email || '',
          phone: profile.phone || '',
          dateOfBirth: profile.dateOfBirth || '',
        });
      } catch {
        if (!active) return;
        setProfileForm((current) => ({
          ...current,
          firstName: user?.firstName || user?.name?.split(' ')[0] || '',
          lastName: user?.lastName || user?.name?.split(' ').slice(1).join(' ') || '',
          email: user?.email || '',
        }));
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    loadProfile();
    loadOrders().catch(() => undefined);

    return () => {
      active = false;
    };
  }, [loadOrders, user]);

  const tabs = useMemo(
    () => [
      { id: 'profile' as const, label: t('profile.tabs.profile'), icon: UserIcon },
      { id: 'orders' as const, label: t('profile.tabs.orders'), icon: PackageIcon },
      { id: 'security' as const, label: t('profile.tabs.security'), icon: KeyRoundIcon },
    ],
    [t]
  );

  const handleProfileSave = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      await profileService.updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phone: profileForm.phone || undefined,
        dateOfBirth: profileForm.dateOfBirth || undefined,
      });
      addNotification(t('notifications.profileUpdatedTitle'), t('notifications.profileUpdatedMessage'), 'success');
    } catch (error: any) {
      addNotification(
        t('notifications.updateFailedTitle'),
        error?.response?.data?.message || t('notifications.profileUpdateFailed'),
        'error'
      );
    }
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addNotification(t('notifications.passwordMismatchTitle'), t('notifications.passwordMismatchMessage'), 'error');
      return;
    }

    try {
      await profileService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      addNotification(t('notifications.passwordUpdatedTitle'), t('notifications.passwordUpdatedMessage'), 'success');
    } catch (error: any) {
      addNotification(
        t('notifications.passwordChangeFailedTitle'),
        error?.response?.data?.message || t('notifications.passwordChangeFailedMessage'),
        'error'
      );
    }
  };

  const resetCancellationForm = useCallback(() => {
    setCancelTarget(null);
    setCancelReason('changed_my_mind');
    setCancelNote('');
  }, []);

  const closeCancelModal = useCallback(() => {
    if (isCancelling) {
      return;
    }

    resetCancellationForm();
  }, [isCancelling, resetCancellationForm]);

  const handleCancelOrder = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!cancelTarget) {
      return;
    }

    try {
      setIsCancelling(true);
      await orderService.cancelOrder(cancelTarget.orderId, {
        reason: cancelReason,
        note: cancelReason === 'other' ? cancelNote : undefined,
      });
      resetCancellationForm();
      await loadOrders();
      addNotification(t('notifications.orderCancelledTitle'), t('notifications.orderCancelledMessage'), 'success');
    } catch (error: any) {
      addNotification(
        t('notifications.orderCancelFailedTitle'),
        error?.response?.data?.message || t('notifications.orderCancelFailedMessage'),
        'error'
      );
    } finally {
      setIsCancelling(false);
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
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-8 dark:border-gray-800 dark:from-gray-900 dark:to-gray-950">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('profile.pageTag')}</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{user?.name || t('profile.myAccount')}</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{profileForm.email || user?.email}</p>
        </div>

        <div className="mt-8 flex flex-col gap-8 lg:flex-row">
          <aside className="lg:w-72">
            <div className="rounded-[2rem] border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                      active
                        ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="flex-1 space-y-6">
            {activeTab === 'profile' && (
              <Card>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('profile.profileDetails')}</h2>
                {profileLoading ? (
                  <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{t('profile.loadingProfile')}</p>
                ) : (
                  <form onSubmit={handleProfileSave} className="mt-6 space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <Input label={t('profile.firstName')} value={profileForm.firstName} onChange={(event) => setProfileForm({ ...profileForm, firstName: event.target.value })} required />
                      <Input label={t('profile.lastName')} value={profileForm.lastName} onChange={(event) => setProfileForm({ ...profileForm, lastName: event.target.value })} required />
                      <Input label={t('profile.email')} type="email" value={profileForm.email} disabled />
                      <Input label={t('profile.phone')} value={profileForm.phone} onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })} />
                      <Input label={t('profile.dateOfBirth')} type="date" value={profileForm.dateOfBirth} onChange={(event) => setProfileForm({ ...profileForm, dateOfBirth: event.target.value })} />
                    </div>
                    <Button type="submit">{t('profile.saveChanges')}</Button>
                  </form>
                )}
              </Card>
            )}

            {activeTab === 'orders' && (
              <Card>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('profile.orderHistory')}</h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('profile.orderHistoryHint')}</p>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  {ordersLoading ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">{t('profile.loadingOrders')}</p>
                  ) : orders.length === 0 ? (
                    <div className="rounded-[2rem] border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
                      <PackageIcon className="mx-auto h-10 w-10 text-gray-300" />
                      <p className="mt-4 text-gray-500 dark:text-gray-400">{t('profile.noOrders')}</p>
                      <Link to="/marketplace" className="mt-6 inline-block">
                        <Button>{t('profile.startShopping')}</Button>
                      </Link>
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div
                        key={order.orderId}
                        className="rounded-[2rem] border border-gray-200 p-5 dark:border-gray-800"
                      >
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                          <div>
                            <p className="text-lg font-semibold text-gray-900 dark:text-white">{t('profile.orderNumber', { id: order.orderId })}</p>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {formatDate(order.orderDate)} | {t('profile.itemsCount', { count: order.itemCount })}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-end gap-3">
                            <StatusBadge status={order.status} />
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{formatEGP(order.totalAmount)}</p>
                            {isOrderCancellable(order.status) && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                  setCancelTarget(order);
                                  setCancelReason('changed_my_mind');
                                  setCancelNote('');
                                }}
                              >
                                {t('orderCancellation.cancelOrder')}
                              </Button>
                            )}
                            <Link to={`/order/${order.orderId}`}>
                              <Button variant="outline">{t('profile.viewOrder')}</Button>
                            </Link>
                          </div>
                        </div>
                        {order.status === 'cancelled' &&
                          (order.cancellationReason || order.cancelledAt || order.cancelledBy || order.cancellationNote) && (
                            <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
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
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )}

            {activeTab === 'security' && (
              <Card>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('profile.changePassword')}</h2>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('profile.changePasswordHint')}</p>
                <form onSubmit={handlePasswordChange} className="mt-6 space-y-4">
                  <Input
                    label={t('profile.currentPassword')}
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })}
                    required
                  />
                  <Input
                    label={t('profile.newPassword')}
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })}
                    required
                  />
                  <Input
                    label={t('profile.confirmNewPassword')}
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })}
                    required
                  />
                  <Button type="submit">{t('profile.updatePassword')}</Button>
                </form>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={closeCancelModal}
        title={t('orderCancellation.modalTitle')}
        size="md"
      >
        <form onSubmit={handleCancelOrder} className="space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {cancelTarget ? t('orderCancellation.modalOrderLabel', { id: cancelTarget.orderId }) : ''}
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('orderCancellation.modalDescription')}</p>
          </div>

          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('orderCancellation.reasonSelectLabel')}
            <select
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value as OrderCancellationReason)}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
            >
              {CUSTOMER_CANCELLATION_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {t(`orderCancellation.reasons.${reason}`)}
                </option>
              ))}
            </select>
          </label>

          {cancelReason === 'other' && (
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('orderCancellation.noteInputLabel')}
              <textarea
                value={cancelNote}
                onChange={(event) => setCancelNote(event.target.value.slice(0, 500))}
                maxLength={500}
                rows={4}
                className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
                placeholder={t('orderCancellation.notePlaceholder')}
              />
            </label>
          )}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={closeCancelModal} disabled={isCancelling}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="danger" isLoading={isCancelling}>
              {t('orderCancellation.confirmAction')}
            </Button>
          </div>
        </form>
      </Modal>

      <Footer />
    </div>
  );
}
