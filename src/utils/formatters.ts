import { DietaryKey, DietaryLevel, Recipe } from '../types/kitchen';

export function formatScaledAmount(amount: number | null, scale: number): string {
  if (amount === null || Number.isNaN(amount)) return '';
  const scaled = amount * scale;
  const whole = Math.floor(scaled);
  const remainder = scaled - whole;

  const fractions: [number, string][] = [
    [0.125, '1/8'],
    [0.25, '1/4'],
    [0.333, '1/3'],
    [0.5, '1/2'],
    [0.666, '2/3'],
    [0.75, '3/4'],
  ];

  for (const [val, label] of fractions) {
    if (Math.abs(remainder - val) < 0.05) {
      return whole > 0 ? `${whole} ${label}` : label;
    }
  }

  if (Math.abs(remainder) < 0.05) return String(whole);
  if (Math.abs(remainder - 1) < 0.05) return String(whole + 1);
  return scaled.toFixed(1).replace(/\.0$/, '');
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function recipeMatchesDietaryFilters(
  recipe: Recipe,
  activeFilters: DietaryKey[],
  includeAdaptable: boolean
): boolean {
  if (activeFilters.length === 0) return true;
  return activeFilters.every((key) => {
    const level: DietaryLevel = recipe.dietary[key].level;
    if (level === 'safe') return true;
    if (level === 'adaptable' && includeAdaptable) return true;
    return false;
  });
}

export function countSafeRestrictions(recipe: Recipe): number {
  return (Object.keys(recipe.dietary) as DietaryKey[]).filter(
    (key) => recipe.dietary[key].level === 'safe'
  ).length;
}
