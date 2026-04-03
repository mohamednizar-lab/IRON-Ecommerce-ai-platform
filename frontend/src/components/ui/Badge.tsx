import React from 'react';
import { useTranslation } from 'react-i18next';
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'ai';
  size?: 'sm' | 'md';
  className?: string;
}
export function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className = ''
}: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    success:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    warning:
    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    error: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    ai: 'bg-rose-600 text-white'
  };
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm'
  };
  return (
    <span
      className={`inline-flex items-center font-semibold rounded-md ${variants[variant]} ${sizes[size]} ${className}`}>

      {children}
    </span>);

}
interface AIMatchBadgeProps {
  score: number;
  className?: string;
}
export function AIMatchBadge({ score, className = '' }: AIMatchBadgeProps) {
  const { t } = useTranslation();
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-bold rounded bg-rose-600 text-white ${className}`}>

      {t('badge.match', { score })}
    </span>);

}
interface StatusBadgeProps {
  status:
  'pending' |
  'payment_pending' |
  'payment_confirmed' |
  'confirmed' |
  'processing' |
  'shipped' |
  'delivered' |
  'cancelled' |
  'rejected' |
  'refunded';
  className?: string;
}
export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { t } = useTranslation();
  const statusConfig = {
    pending: {
      label: t('orderStatus.pending'),
      variant: 'warning' as const
    },
    payment_pending: {
      label: t('orderStatus.payment_pending'),
      variant: 'warning' as const
    },
    payment_confirmed: {
      label: t('orderStatus.payment_confirmed'),
      variant: 'info' as const
    },
    confirmed: {
      label: t('orderStatus.confirmed'),
      variant: 'info' as const
    },
    processing: {
      label: t('orderStatus.processing'),
      variant: 'info' as const
    },
    shipped: {
      label: t('orderStatus.shipped'),
      variant: 'info' as const
    },
    delivered: {
      label: t('orderStatus.delivered'),
      variant: 'success' as const
    },
    cancelled: {
      label: t('orderStatus.cancelled'),
      variant: 'error' as const
    },
    rejected: {
      label: t('orderStatus.rejected'),
      variant: 'error' as const
    },
    refunded: {
      label: t('orderStatus.refunded'),
      variant: 'default' as const
    }
  };
  const config = statusConfig[status];
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>);

}
