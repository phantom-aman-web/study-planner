import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  iconColor?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  iconColor = 'text-amber-500'
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 rounded-2xl bg-gray-50/80 border border-dashed border-gray-200 text-center w-full">
      <Icon className={`w-8 h-8 mb-2 ${iconColor}`} />
      <h4 className="text-sm font-extrabold text-charcoal-900">{title}</h4>
      <p className="text-xs text-gray-500 max-w-xs mt-0.5 mb-4 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button
          variant="pastel-yellow"
          size="sm"
          onClick={onAction}
          className="font-bold"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
