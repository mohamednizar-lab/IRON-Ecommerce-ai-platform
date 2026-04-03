import React from 'react';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface FloatingStylistButtonProps {
  onClick: () => void;
}

export function FloatingStylistButton({ onClick }: FloatingStylistButtonProps) {
  const { i18n, t } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';

  return (
    <motion.button
      onClick={onClick}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title={t('chat.tooltip')}
      aria-label={t('chat.tooltip')}
      className={`fixed z-50 h-14 w-14 rounded-full bg-rose-600 text-white shadow-lg shadow-rose-600/30 transition-colors hover:bg-rose-700 ${
        isRTL ? 'left-4 md:left-6' : 'right-4 md:right-6'
      } bottom-4 md:bottom-6`}
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <MessageCircle className="mx-auto h-6 w-6" />
    </motion.button>
  );
}
