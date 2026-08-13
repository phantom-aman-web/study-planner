import React from 'react';
import { Card } from '../ui/Card';
import { CircularProgress } from '../ui/Progress';
import { ArrowUpRight, ArrowDownRight, MoreHorizontal, Briefcase, Clock, CheckCircle2 } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  percentage: number;
  subtitle: string;
  change: string;
  isPositive?: boolean;
  variant: 'pastel-yellow' | 'pastel-pink' | 'pastel-lavender';
  iconType?: 'progress' | 'attendance' | 'assignment';
  onDetailsClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  percentage,
  subtitle,
  change,
  isPositive = true,
  variant,
  iconType = 'progress',
  onDetailsClick,
}) => {
  const getIcon = () => {
    switch (iconType) {
      case 'progress':
        return <Briefcase className="w-4 h-4 text-charcoal-900" />;
      case 'attendance':
        return <Clock className="w-4 h-4 text-charcoal-900" />;
      case 'assignment':
        return <CheckCircle2 className="w-4 h-4 text-charcoal-900" />;
      default:
        return <Briefcase className="w-4 h-4 text-charcoal-900" />;
    }
  };

  return (
    <Card variant={variant} className="flex flex-col justify-between p-6 shadow-soft hover:-translate-y-0.5 transition-transform">
      
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-white/70 shadow-2xs">
            {getIcon()}
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
            {title}
          </span>
        </div>
        
        <button className="text-gray-400 hover:text-charcoal-900 p-1 rounded-full hover:bg-white/50 transition-colors">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content & Stats */}
      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-4xl sm:text-5xl font-black text-charcoal-900 tracking-tight">
          {value}
        </span>

        {/* Change Badge */}
        <div className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 border border-white/60 shadow-2xs ${
          isPositive ? 'text-emerald-700' : 'text-rose-700'
        }`}>
          {isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
          {change}
        </div>
      </div>

      {/* Footer Subtitle & CTA */}
      <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-700">{subtitle}</span>
        
        <button
          onClick={onDetailsClick}
          className="inline-flex items-center gap-1 text-xs font-bold text-charcoal-900 bg-white/80 hover:bg-white px-3 py-1.5 rounded-full shadow-2xs transition-all hover:scale-105"
        >
          See Details
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

    </Card>
  );
};
