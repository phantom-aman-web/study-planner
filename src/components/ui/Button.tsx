import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'pastel-yellow' | 'pastel-pink' | 'pastel-lavender' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary: 'bg-charcoal-800 text-white hover:bg-charcoal-900 shadow-sm hover:shadow-md',
    secondary: 'bg-gray-100 text-charcoal-800 hover:bg-gray-200',
    'pastel-yellow': 'bg-pastel-yellow text-charcoal-900 hover:bg-yellow-200 shadow-soft',
    'pastel-pink': 'bg-pastel-pink text-charcoal-900 hover:bg-pink-200 shadow-soft',
    'pastel-lavender': 'bg-pastel-lavender text-charcoal-900 hover:bg-purple-200 shadow-soft',
    outline: 'border border-gray-200 bg-white text-charcoal-800 hover:bg-gray-50 shadow-sm',
    ghost: 'text-gray-600 hover:text-charcoal-900 hover:bg-gray-100/70',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-6 py-3 gap-2.5 font-semibold',
  };

  return (
    <button
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
      {...props}
    >
      {children}
    </button>
  );
};
