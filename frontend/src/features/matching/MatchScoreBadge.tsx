import React from 'react';
import { Sparkles } from 'lucide-react';

interface MatchScoreBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const MatchScoreBadge: React.FC<MatchScoreBadgeProps> = ({
  score,
  size = 'md',
  showIcon = true,
}) => {
  const rounded = Math.round(score);

  const getTheme = (val: number) => {
    if (val >= 80) {
      return {
        bg: 'bg-emerald-50 border-emerald-300 text-emerald-800',
        dot: 'bg-emerald-500',
        ring: 'text-emerald-600',
      };
    }
    if (val >= 60) {
      return {
        bg: 'bg-indigo-50 border-indigo-300 text-indigo-800',
        dot: 'bg-indigo-500',
        ring: 'text-indigo-600',
      };
    }
    if (val >= 40) {
      return {
        bg: 'bg-amber-50 border-amber-300 text-amber-800',
        dot: 'bg-amber-500',
        ring: 'text-amber-600',
      };
    }
    return {
      bg: 'bg-slate-100 border-slate-300 text-slate-700',
      dot: 'bg-slate-400',
      ring: 'text-slate-500',
    };
  };

  const theme = getTheme(rounded);

  const sizes = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-2xs font-sans tracking-tight ${theme.bg} ${sizes[size]}`}
    >
      {showIcon && <Sparkles className="w-3 h-3 shrink-0" />}
      <span>{rounded}% Match</span>
    </span>
  );
};
