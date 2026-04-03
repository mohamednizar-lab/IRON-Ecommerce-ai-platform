import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircleIcon, MapPinIcon, ShieldCheckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { orderService, OrderDetailsDto } from '../services/orderService';
import { formatEGP } from '../utils/formatCurrency';
import { PRODUCT_PLACEHOLDER_IMAGE } from '../utils/productPlaceholder';

const CARD_PAYMENT_METHOD = 'Visa / Card';

const PAYMENT_METHODS = [
  { value: 'Cash on Delivery', labelKey: 'checkout.paymentMethods.cod', descKey: 'checkout.paymentMethods.codDesc' },
  { value: CARD_PAYMENT_METHOD, labelKey: 'checkout.paymentMethods.card', descKey: 'checkout.paymentMethods.cardDesc' },
];

interface CardFormState {
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
}

type CardFormErrors = Partial<Record<keyof CardFormState, string>>;

const EMPTY_CARD_FORM: CardFormState = {
  cardholderName: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
};

const isCardPaymentMethod = (paymentMethod: string) => paymentMethod === CARD_PAYMENT_METHOD;

const formatCardNumber = (value: string) =>
  value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ').trim();

const formatExpiryDate = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const isValidCardNumber = (value: string) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let checksum = 0;
  let shouldDouble = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    checksum += digit;
    shouldDouble = !shouldDouble;
  }

  return checksum % 10 === 0;
};

const isValidExpiryDate = (value: string) => {
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return false;
  }

  const month = Number(match[1]);
  const year = Number(match[2]);
  if (month < 1 || month > 12) {
    return false;
  }

  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;

  return year > currentYear || (year === currentYear && month >= currentMonth);
};

export function CheckoutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { items, totalAmount, clearCart } = useCart();
  const { addNotification } = useNotification();
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderDetailsDto | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [shippingInfo, setShippingInfo] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Egypt',
  });
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].value);
  const [notes, setNotes] = useState('');
  const [cardForm, setCardForm] = useState<CardFormState>(EMPTY_CARD_FORM);
  const [cardErrors, setCardErrors] = useState<CardFormErrors>({});

  const shippingCost = totalAmount > 5000 ? 0 : 120;
  const tax = totalAmount * 0.08;
  const grandTotal = useMemo(() => totalAmount + shippingCost + tax, [shippingCost, tax, totalAmount]);
  const requiresCardDetails = isCardPaymentMethod(paymentMethod);

  const validateCardForm = (): CardFormErrors => {
    const errors: CardFormErrors = {};

    if (cardForm.cardholderName.trim().length < 3) {
      errors.cardholderName = t('checkout.cardholderNameError');
    }

    if (!isValidCardNumber(cardForm.cardNumber)) {
      errors.cardNumber = t('checkout.cardNumberError');
    }

    if (!isValidExpiryDate(cardForm.expiryDate)) {
      errors.expiryDate = t('checkout.expiryDateError');
    }

    if (!/^\d{3,4}$/.test(cardForm.cvv)) {
      errors.cvv = t('checkout.cvvError');
    }

    return errors;
  };

  const handlePaymentMethodChange = (nextPaymentMethod: string) => {
    setPaymentMethod(nextPaymentMethod);

    if (!isCardPaymentMethod(nextPaymentMethod)) {
      setIsPaymentModalOpen(false);
      setCardErrors({});
    }
  };

  const submitOrder = async () => {
    setIsProcessing(true);

    try {
      // Placeholder card flow: validate card fields in the browser only.
      // Raw PAN/CVV must not be sent to or stored by the API until a real gateway exists.
      const result = await orderService.checkout({
        paymentMethod,
        notes: notes.trim() || undefined,
        shippingAddress: shippingInfo,
      });

      await clearCart();
      setCompletedOrder(result);
      setIsPaymentModalOpen(false);
      setCardErrors({});
      setCardForm(EMPTY_CARD_FORM);

      const isPaymentPending = result.status === 'payment_pending';
      addNotification(
        isPaymentPending ? t('notifications.paymentSubmittedTitle') : t('notifications.orderPlacedTitle'),
        isPaymentPending
          ? t('notifications.paymentSubmittedMessage', { id: result.orderId })
          : t('notifications.orderPlacedMessage', { id: result.orderId }),
        'success'
      );
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data ||
        t('checkout.checkoutFailedDescription');
      addNotification(
        t('checkout.checkoutFailedTitle'),
        typeof message === 'string' ? message : t('checkout.checkoutFailedDescription'),
        'error'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePlaceOrder = async (event: React.FormEvent) => {
    event.preventDefault();

    if (requiresCardDetails) {
      setCardErrors({});
      setIsPaymentModalOpen(true);
      return;
    }

    await submitOrder();
  };

  const handleCardSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const errors = validateCardForm();
    setCardErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    await submitOrder();
  };

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-900">
            <ShieldCheckIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">{t('checkout.adminRestrictedTitle')}</h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">{t('checkout.adminRestrictedDescription')}</p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/marketplace">
              <Button>{t('checkout.continueShopping')}</Button>
            </Link>
            <Link to="/admin">
              <Button variant="outline">{t('checkout.goToDashboard')}</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (completedOrder) {
    const isPaymentPending = completedOrder.status === 'payment_pending';

    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Header />
        <main className="mx-auto max-w-[960px] px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircleIcon className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
            {isPaymentPending ? t('checkout.paymentSubmittedTitle') : t('checkout.orderConfirmed')}
          </h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">
            {isPaymentPending ? t('checkout.paymentSubmittedDescription') : t('checkout.thankYou')}
          </p>
          <p className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
            {t('checkout.orderId')} #{completedOrder.orderId}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Button onClick={() => navigate(`/order/${completedOrder.orderId}`)}>{t('checkout.trackOrder')}</Button>
            <Button variant="outline" onClick={() => navigate('/marketplace')}>
              {t('checkout.continueShopping')}
            </Button>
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('checkout.emptyCartTitle')}</h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">{t('checkout.emptyCartDescription')}</p>
          <Link to="/cart" className="mt-8 inline-block">
            <Button>{t('checkout.returnToCart')}</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('checkout.title')}</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{t('checkout.shippingAndPayment')}</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{t('checkout.description')}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            <section className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-900/30">
                  <MapPinIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('checkout.shippingInfo')}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t('checkout.shippingInfoHint')}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Input label={t('checkout.fullName')} value={shippingInfo.fullName} onChange={(event) => setShippingInfo({ ...shippingInfo, fullName: event.target.value })} required />
                <Input label={t('checkout.email')} type="email" value={shippingInfo.email} onChange={(event) => setShippingInfo({ ...shippingInfo, email: event.target.value })} required />
                <Input label={t('checkout.phone')} value={shippingInfo.phone} onChange={(event) => setShippingInfo({ ...shippingInfo, phone: event.target.value })} required />
                <Input label={t('checkout.country')} value={shippingInfo.country} onChange={(event) => setShippingInfo({ ...shippingInfo, country: event.target.value })} required />
                <div className="md:col-span-2">
                  <Input label={t('checkout.street')} value={shippingInfo.street} onChange={(event) => setShippingInfo({ ...shippingInfo, street: event.target.value })} required />
                </div>
                <Input label={t('checkout.city')} value={shippingInfo.city} onChange={(event) => setShippingInfo({ ...shippingInfo, city: event.target.value })} required />
                <Input label={t('checkout.state')} value={shippingInfo.state} onChange={(event) => setShippingInfo({ ...shippingInfo, state: event.target.value })} required />
                <Input label={t('checkout.zipCode')} value={shippingInfo.zipCode} onChange={(event) => setShippingInfo({ ...shippingInfo, zipCode: event.target.value })} required />
              </div>
            </section>

            <section className="rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('checkout.paymentMethod')}</h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('checkout.paymentMethodHint')}</p>

              <div className="mt-6 grid gap-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                      paymentMethod === method.value
                        ? 'border-gray-900 bg-gray-50 dark:border-white dark:bg-gray-950'
                        : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={(event) => handlePaymentMethodChange(event.target.value)}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{t(method.labelKey)}</p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t(method.descKey)}</p>
                    </div>
                  </label>
                ))}
              </div>

              {requiresCardDetails && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
                  {t('checkout.cardPlaceholderHint')}
                </div>
              )}

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('checkout.orderNotes')}</label>
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={4}
                  className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
                  placeholder={t('checkout.orderNotesPlaceholder')}
                />
              </div>
            </section>

            <Button type="submit" size="lg" className="w-full" isLoading={isProcessing}>
              {requiresCardDetails ? t('checkout.enterPaymentDetails') : t('checkout.placeOrder')}
            </Button>
          </form>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[2rem] border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('cart.orderSummary')}</h2>
              <div className="mt-6 space-y-4">
                {items.map((item) => (
                  <div key={item.cartItemId} className="flex items-center gap-4">
                    <img
                      src={item.product.primaryImageUrl || item.product.imageUrls?.[0] || PRODUCT_PLACEHOLDER_IMAGE}
                      alt={item.product.name}
                      className="h-16 w-16 rounded-2xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{item.product.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('checkout.qty', { count: item.quantity })}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatEGP((item.product.price || 0) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-gray-200 pt-4 text-sm dark:border-gray-800">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('common.subtotal')}</span>
                  <span>{formatEGP(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('common.shipping')}</span>
                  <span>{shippingCost === 0 ? t('common.free') : formatEGP(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>{t('cart.taxLabel')}</span>
                  <span>{formatEGP(tax)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-semibold text-gray-900 dark:border-gray-800 dark:text-white">
                  <span>{t('common.total')}</span>
                  <span>{formatEGP(grandTotal)}</span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <ShieldCheckIcon className="h-4 w-4 text-rose-600" />
                  {t('checkout.secureHint')}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          if (!isProcessing) {
            setIsPaymentModalOpen(false);
          }
        }}
        title={t('checkout.paymentDetailsTitle')}
        size="lg"
      >
        <form onSubmit={handleCardSubmit} className="space-y-5">
          <p className="text-sm text-gray-600 dark:text-gray-400">{t('checkout.paymentDetailsDescription')}</p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Input
                label={t('checkout.nameOnCard')}
                value={cardForm.cardholderName}
                onChange={(event) => setCardForm((current) => ({ ...current, cardholderName: event.target.value }))}
                autoComplete="cc-name"
                error={cardErrors.cardholderName}
                required
              />
            </div>
            <div className="md:col-span-2">
              <Input
                label={t('checkout.cardNumber')}
                value={cardForm.cardNumber}
                onChange={(event) =>
                  setCardForm((current) => ({ ...current, cardNumber: formatCardNumber(event.target.value) }))
                }
                autoComplete="cc-number"
                inputMode="numeric"
                maxLength={19}
                error={cardErrors.cardNumber}
                required
              />
            </div>
            <Input
              label={t('checkout.expiryDate')}
              value={cardForm.expiryDate}
              onChange={(event) =>
                setCardForm((current) => ({ ...current, expiryDate: formatExpiryDate(event.target.value) }))
              }
              autoComplete="cc-exp"
              inputMode="numeric"
              maxLength={5}
              placeholder="MM/YY"
              error={cardErrors.expiryDate}
              required
            />
            <Input
              label={t('checkout.cvv')}
              value={cardForm.cvv}
              onChange={(event) =>
                setCardForm((current) => ({ ...current, cvv: event.target.value.replace(/\D/g, '').slice(0, 4) }))
              }
              autoComplete="cc-csc"
              inputMode="numeric"
              maxLength={4}
              type="password"
              error={cardErrors.cvv}
              required
            />
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400">
            <p className="font-semibold text-gray-900 dark:text-white">{t('checkout.placeholderPaymentTitle')}</p>
            <p className="mt-2">{t('checkout.placeholderPaymentDescription')}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPaymentModalOpen(false)}
              disabled={isProcessing}
            >
              {t('checkout.backToCheckout')}
            </Button>
            <Button type="submit" isLoading={isProcessing}>
              {t('checkout.submitPaymentAttempt')}
            </Button>
          </div>
        </form>
      </Modal>

      <Footer />
    </div>
  );
}
