import React from 'react';
import { SparklesIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
interface AIConfidenceBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}
export function AIConfidenceBadge({
  score,
  size = 'md',
  showLabel = true,
  className = ''
}: AIConfidenceBadgeProps) {
  const { t } = useTranslation();
  const getColorClass = () => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 70) return 'bg-amber-500';
    return 'bg-red-500';
  };
  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5'
  };
  return (
    <div
      className={`inline-flex items-center gap-1.5 ${getColorClass()} text-white font-semibold rounded-md ${sizes[size]} ${className}`}>

      <SparklesIcon className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      {score}%{showLabel && ` ${t('ai.match')}`}
    </div>);

}
interface AIExplanationProps {
  reasons: string[];
  className?: string;
}
export function AIExplanation({ reasons, className = '' }: AIExplanationProps) {
  return (
    <div
      className={`bg-gradient-to-r from-rose-50 to-amber-50 dark:from-rose-900/20 dark:to-amber-900/20 rounded-xl p-4 ${className}`}>

      <div className="flex items-center gap-2 mb-3">
        <SparklesIcon className="w-5 h-5 text-rose-600" />
        <h4 className="font-semibold text-gray-900 dark:text-white">
          Why this recommendation?
        </h4>
      </div>
      <ul className="space-y-2">
        {reasons.map((reason, index) =>
        <li
          key={index}
          className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">

            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full mt-1.5 flex-shrink-0" />
            {reason}
          </li>
        )}
      </ul>
    </div>);

}
