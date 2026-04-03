import React from 'react';
import { Link } from 'react-router-dom';
import { SparklesIcon, ArrowRightIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Product } from '../../types';
import { AIConfidenceBadge } from './AIConfidenceBadge';
import { formatEGP } from '../../utils/formatCurrency';
import { PRODUCT_PLACEHOLDER_IMAGE } from '../../utils/productPlaceholder';

interface AIRecommendationCardProps {
  product: Product;
  matchReasons?: string[];
  index?: number;
}

export function AIRecommendationCard({
  product,
  matchReasons = [],
  index = 0,
}: AIRecommendationCardProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
    >
      <Link to={`/product/${product.id}`} className="flex gap-4 p-4">
        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
          <img
            src={product.primaryImageUrl || product.imageUrls?.[0] || PRODUCT_PLACEHOLDER_IMAGE}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">{product.brand}</p>
              <h4 className="line-clamp-1 font-medium text-gray-900 dark:text-white">{product.name}</h4>
            </div>
            {product.aiMatchScore && (
              <AIConfidenceBadge score={product.aiMatchScore} size="sm" showLabel={false} />
            )}
          </div>

          <p className="mb-2 font-bold text-rose-600">{formatEGP(product.price)}</p>

          {matchReasons.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <SparklesIcon className="h-3 w-3 text-rose-500" />
              <span className="line-clamp-1">{matchReasons[0]}</span>
            </div>
          )}
        </div>

        <ArrowRightIcon className="h-5 w-5 flex-shrink-0 self-center text-gray-400" aria-label={t('common.view')} />
      </Link>
    </motion.div>
  );
}
