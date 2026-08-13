import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BadgeProps {
  variant?: 'in-progress' | 'done' | 'on-hold' | 'cyan' | 'blue' | 'purple' | 'emerald' | 'gray' | 'error' | 'warning';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'gray',
  children,
  className,
}) => {
  const baseStyles = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold';

  const variants = {
    'in-progress': 'bg-purple-100 text-purple-700 border border-purple-200',
    'done': 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    'on-hold': 'bg-rose-100 text-rose-700 border border-rose-200',
    cyan: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200',
    emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    gray: 'bg-gray-100 text-gray-700 border border-gray-200',
    error: 'bg-rose-50 text-rose-700 border border-rose-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  };

  const statusDots = {
    'in-progress': 'bg-purple-500',
    'done': 'bg-emerald-500',
    'on-hold': 'bg-rose-500',
  };

  return (
    <span className={twMerge(clsx(baseStyles, variants[variant], className))}>
      {variant in statusDots && (
        <span className={clsx('w-1.5 h-1.5 rounded-full', statusDots[variant as keyof typeof statusDots])} />
      )}
      {children}
    </span>
  );
};
