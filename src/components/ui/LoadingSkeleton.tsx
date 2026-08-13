import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface LoadingSkeletonProps {
  className?: string;
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ className, count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={twMerge(
            clsx(
              'animate-pulse bg-gray-100 rounded-2xl w-full h-16',
              className
            )
          )}
        />
      ))}
    </>
  );
};
