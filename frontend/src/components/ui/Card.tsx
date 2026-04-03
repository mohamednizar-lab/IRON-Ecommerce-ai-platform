import React, { ReactNode } from 'react';
interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  onClick?: () => void;
}
export function Card({
  children,
  className = '',
  padding = 'md',
  hover = false,
  onClick
}: CardProps) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };
  return (
    <div
      className={`
        bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800
        ${paddingStyles[padding]}
        ${hover ? 'hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-200 cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}>

      {children}
    </div>);

}
interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}
export function StatCard({
  title,
  value,
  change,
  icon,
  trend = 'neutral'
}: StatCardProps) {
  const trendColors = {
    up: 'text-green-600 dark:text-green-400',
    down: 'text-red-600 dark:text-red-400',
    neutral: 'text-gray-600 dark:text-gray-400'
  };
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          {change !== undefined &&
          <p className={`mt-1 text-sm font-medium ${trendColors[trend]}`}>
              {trend === 'up' ? '+' : trend === 'down' ? '-' : ''}
              {Math.abs(change)}%
              <span className="text-gray-500 dark:text-gray-400 ml-1">
                vs last month
              </span>
            </p>
          }
        </div>
        {icon &&
        <div className="p-3 bg-rose-100 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400">
            {icon}
          </div>
        }
      </div>
    </Card>);

}
