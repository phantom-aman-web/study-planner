import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'white' | 'pastel-yellow' | 'pastel-pink' | 'pastel-lavender' | 'pastel-mint' | 'pastel-sky';
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'white',
  className,
  children,
  ...props
}) => {
  const baseStyles = 'rounded-2xl p-6 transition-all duration-300 relative overflow-hidden';

  const variants = {
    white: 'bg-white shadow-soft border border-gray-100/80 hover:shadow-soft-lg',
    'pastel-yellow': 'bg-pastel-yellowLight text-charcoal-900 border border-yellow-200/50 shadow-soft',
    'pastel-pink': 'bg-pastel-pinkLight text-charcoal-900 border border-pink-200/50 shadow-soft',
    'pastel-lavender': 'bg-pastel-lavenderLight text-charcoal-900 border border-purple-200/50 shadow-soft',
    'pastel-mint': 'bg-pastel-mintLight text-charcoal-900 border border-emerald-200/50 shadow-soft',
    'pastel-sky': 'bg-pastel-skyLight text-charcoal-900 border border-sky-200/50 shadow-soft',
  };

  return (
    <div
      className={twMerge(clsx(baseStyles, variants[variant], className))}
      {...props}
    >
      {children}
    </div>
  );
};
