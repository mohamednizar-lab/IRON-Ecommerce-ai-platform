import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBagIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Product } from '../../types';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNotification } from '../../context/NotificationContext';
import { formatEGP } from '../../utils/formatCurrency';
import { PRODUCT_PLACEHOLDER_IMAGE } from '../../utils/productPlaceholder';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuth();
  const { addItem, isInCart } = useCart();
  const { addNotification } = useNotification();
  const stock = product.stockCount ?? product.stock ?? 0;
  const inCart = isInCart(String(product.id));
  const primaryImage = product.primaryImageUrl || product.imageUrls?.[0] || PRODUCT_PLACEHOLDER_IMAGE;

  const handleAddToCart = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    try {
      await addItem(product, 1);
      addNotification(t('notifications.addedToCartTitle'), t('notifications.addedToCartMessage', { name: product.name }), 'success');
    } catch (error: any) {
      addNotification(
        t('notifications.addToCartFailedTitle'),
        error?.response?.data?.message || t('notifications.addToCartFailedMessage'),
        'error'
      );
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="aspect-[4/4.4] overflow-hidden bg-gray-100 dark:bg-gray-800">
          <img
            src={primaryImage}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                {product.brand || 'IRONA'}
              </p>
              <h3 className="mt-2 line-clamp-2 text-base font-semibold text-gray-900 dark:text-white">
                {product.name}
              </h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                stock > 0
                  ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
              }`}
            >
              {stock > 0 ? t('productCard.inStock', { count: stock }) : t('productCard.outOfStock')}
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatEGP(product.price || 0)}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{product.category || product.brand || 'IRONA'}</p>
            </div>
          </div>
        </div>
      </Link>

      <div className="mt-auto px-5 pb-5">
        <Button
          className="w-full"
          variant={isAdmin || inCart ? 'outline' : 'primary'}
          onClick={handleAddToCart}
          disabled={stock <= 0 || isAdmin}
          leftIcon={isAdmin ? undefined : <ShoppingBagIcon className="h-4 w-4" />}
        >
          {stock <= 0
            ? t('productCard.unavailable')
            : isAdmin
              ? t('productCard.adminViewOnly')
              : inCart
                ? t('productCard.inCart')
                : t('productCard.addToCart')}
        </Button>
      </div>
    </motion.article>
  );
}
