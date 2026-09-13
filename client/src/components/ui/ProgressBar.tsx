import React from 'react';
import { clsx } from 'clsx';

interface ProgressBarProps {
  value: number; // 0 - 100
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'brand' | 'success' | 'warning' | 'danger';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  className,
  showLabel = false,
  size = 'md',
  color = 'brand',
}) => {
  const clampedValue = Math.min(Math.max(value, 0), 100);

  const heights = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  const colors = {
    brand: 'bg-brand-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
  };

  // Dynamic color selection based on percentage if not explicitly given
  const getDynamicColor = () => {
    if (color !== 'brand') return colors[color];
    if (clampedValue === 100) return 'bg-emerald-500';
    if (clampedValue >= 60) return 'bg-brand-500';
    if (clampedValue >= 30) return 'bg-sky-500';
    return 'bg-amber-500';
  };

  return (
    <div className={clsx('w-full', className)}>
      <div className={clsx('w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden', heights[size])}>
        <div
          className={clsx('h-full transition-all duration-500 ease-out rounded-full', getDynamicColor())}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center mt-1 text-xs text-slate-500 dark:text-slate-400">
          <span>Progress</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{clampedValue}%</span>
        </div>
      )}
    </div>
  );
};
