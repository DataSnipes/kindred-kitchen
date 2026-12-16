import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { DietaryLevel } from '../types/kitchen';

interface DietaryStatusIconProps {
  level: DietaryLevel;
  className?: string;
}

export function DietaryStatusIcon({ level, className = 'w-3.5 h-3.5' }: DietaryStatusIconProps) {
  if (level === 'safe') {
    return <CheckCircle2 className={`${className} text-emerald-800 shrink-0`} strokeWidth={2} />;
  }
  if (level === 'adaptable') {
    return <RefreshCw className={`${className} text-amber-700 shrink-0`} strokeWidth={2} />;
  }
  return <XCircle className={`${className} text-zinc-400 shrink-0`} strokeWidth={1.75} />;
}

export function getDietaryLevelTextClass(level: DietaryLevel): string {
  if (level === 'safe') return 'text-emerald-900 font-medium';
  if (level === 'adaptable') return 'text-amber-800 font-medium';
  return 'text-zinc-500';
}

export function getDietaryLevelShortLabel(level: DietaryLevel): string {
  if (level === 'safe') return 'Safe';
  if (level === 'adaptable') return 'Adaptable';
  return 'Avoid';
}
