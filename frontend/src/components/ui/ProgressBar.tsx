import React from 'react';

export interface ProgressBarProps {
  value: number; // 0 to 100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  colorScheme?: 'indigo' | 'emerald' | 'amber' | 'dynamic';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  size = 'md',
  showLabel = false,
  colorScheme = 'dynamic',
}) => {
  const clampedValue = Math.min(100, Math.max(0, value));

  const heights = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const getDynamicColor = (val: number) => {
    if (val >= 80) return 'bg-emerald-500';
    if (val >= 60) return 'bg-indigo-600';
    if (val >= 40) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getColor = () => {
    if (colorScheme === 'emerald') return 'bg-emerald-500';
    if (colorScheme === 'indigo') return 'bg-indigo-600';
    if (colorScheme === 'amber') return 'bg-amber-500';
    return getDynamicColor(clampedValue);
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1 text-xs font-medium text-slate-700">
          <span>Match Progress</span>
          <span>{clampedValue}%</span>
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className={`${getColor()} ${heights[size]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
};
