import { DietaryKey, DietaryLevel, MealCategory } from '../types/kitchen';

export interface DietaryMeta {
  key: DietaryKey;
  label: string;
  shortLabel: string;
  summary: string;
  kitchenWatchouts: string[];
  safeSwaps: { avoid: string; useInstead: string }[];
  prepProtocol: string;
}

export const DIETARY_LIST: DietaryMeta[] = [
  {
    key: 'glutenFree',
    label: 'Gluten-Free',
    shortLabel: 'Gluten-Free',
    summary:
      'Excludes wheat, barley, rye, triticale, spelt, and conventional soy or malt sauces.',
    kitchenWatchouts: [
      'Traditional soy sauce, miso fermented with barley koji, and Worcestershire sauce',
      'Shared spice blends, bouillon cubes, and cornmeal milled on wheat equipment',
      'Standard baking powder or oat flour without a gluten-free batch label',
    ],
    safeSwaps: [
      { avoid: 'Wheat soy sauce', useInstead: 'Brewed gluten-free tamari or coconut aminos' },
      { avoid: 'All-purpose wheat flour', useInstead: 'Stone-ground buckwheat, sorghum, or chickpea flour' },
      { avoid: 'Wheat breadcrumbs', useInstead: 'Toasted sunflower seed meal or GF rolled oats' },
    ],
    prepProtocol:
      'Verify condiments, broths, and baking powders for hidden wheat starch or barley malt.',
  },
  {
    key: 'celiacSafe',
    label: 'Celiac-Safe',
    shortLabel: 'Celiac-Safe',
    summary:
      'Stricter than general gluten-free: prevents cross-contact (<20 ppm) with certified ingredients and clean cookware.',
    kitchenWatchouts: [
      'Scratched wooden spoons, cutting boards, colanders, or shared toaster racks',
      'Bulk-bin flours, lentils, oats, and nuts exposed to shared scoops',
      'Butter or condiment jars double-dipped with wheat bread knives',
    ],
    safeSwaps: [
      { avoid: 'Unverified bulk oats', useInstead: 'Purity-protocol certified gluten-free oats' },
      { avoid: 'Shared wooden boards', useInstead: 'Dedicated stainless steel, glass, or parchment-lined pans' },
      { avoid: 'Restaurant-style spice mixes', useInstead: 'Single-origin certified gluten-free herbs and sea salt' },
    ],
    prepProtocol:
      'Use fresh parchment on baking sheets, wash pans thoroughly, and pull ingredients from dedicated sealed jars.',
  },
  {
    key: 'salicylateFriendly',
    label: 'Low-Salicylate',
    shortLabel: 'Low-Salicylate',
    summary:
      'Built for salicylate sensitivity (RPAH / Failsafe approach), skipping nightshades, berries, olive oil, and heavy dried spices.',
    kitchenWatchouts: [
      'Tomatoes, bell peppers, berries, citrus zest, avocado, and dried herbs',
      'Extra-virgin olive oil, coconut oil (moderate-high for some), and honey',
      'Apple and pear skins—always peel thickly to dramatically lower salicylate load',
    ],
    safeSwaps: [
      { avoid: 'Extra-virgin olive oil', useInstead: 'Cold-pressed sunflower, safflower, or rice bran oil' },
      { avoid: 'Garlic, rosemary & paprika', useInstead: 'Fresh chives, parsley, leeks, and flaky sea salt' },
      { avoid: 'Tomatoes & citrus', useInstead: 'Peeled Bartlett pear, cabbage, bok choy, or cauliflower' },
    ],
    prepProtocol:
      'Peel pears and potatoes generously; rely on fresh chives, shallots, or leeks for gentle aromatic depth.',
  },
  {
    key: 'lactoseFree',
    label: 'Lactose-Free',
    shortLabel: 'Lactose-Free',
    summary:
      'Free from milk sugar (lactose), using dairy-free alternatives or naturally low-lactose culinary swaps.',
    kitchenWatchouts: [
      'Fluid cow milk, heavy cream, ricotta, cream cheese, and condensed milk',
      'Whey protein concentrates or milk solids hidden in baked goods and dressings',
      'Standard butter (contains trace lactose; many sensitive cooks prefer clarified ghee or plant fat)',
    ],
    safeSwaps: [
      { avoid: 'Heavy dairy cream', useInstead: 'Unsweetened oat cream, coconut cream, or blended cauliflower' },
      { avoid: 'Unsalted dairy butter', useInstead: 'Solid coconut oil, sunflower oil, or clarified lactose-free ghee' },
      { avoid: 'Dairy yogurt', useInstead: 'Cultured unsweetened coconut or soy yogurt' },
    ],
    prepProtocol:
      'Check chocolate, stocks, and pastry crusts for milk powder or butterfat additives.',
  },
  {
    key: 'diabetesFriendly',
    label: 'Diabetes-Friendly',
    shortLabel: 'Diabetes-Friendly',
    summary:
      'Balances fiber, protein, and healthy fats per serving to support steady post-meal blood glucose with minimal refined sugar.',
    kitchenWatchouts: [
      'Refined white flour, white rice alone, honey, agave, and fruit juice glazes',
      'Hidden maltodextrin or cane sugar in store-bought sauces and yogurts',
      'Large unbuffered starch portions lacking protein or soluble fiber',
    ],
    safeSwaps: [
      { avoid: 'Refined cane sugar', useInstead: 'Monk fruit blend, stevia, or small portions of low-GI whole fruit' },
      { avoid: 'Plain white rice', useInstead: '50/50 cauliflower-rice blend or high-fiber legume bases' },
      { avoid: 'Refined wheat crust', useInstead: 'Chickpea flour (socca) or buckwheat with nut/seed fiber' },
    ],
    prepProtocol:
      'Pair carbohydrates with 15g+ protein or 5g+ fiber per serving and track net carbs explicitly.',
  },
];

export const DIETARY_MAP: Record<DietaryKey, DietaryMeta> = DIETARY_LIST.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<DietaryKey, DietaryMeta>
);

export const DIETARY_LEVEL_LABELS: Record<
  DietaryLevel,
  { label: string; short: string; description: string }
> = {
  safe: {
    label: 'Safe as Written',
    short: 'Safe',
    description: 'Naturally friendly with ingredients listed',
  },
  adaptable: {
    label: 'Easily Adaptable',
    short: 'Adaptable',
    description: 'Includes a tested cook swap note',
  },
  avoid: {
    label: 'Contains Triggers',
    short: 'Not Suitable',
    description: 'Contains core triggers for this restriction',
  },
};

export const MEAL_CATEGORIES: MealCategory[] = [
  'Weeknight Mains',
  'Baking & Bread',
  'Soups & Bowls',
  'Breakfast',
  'Sweet Treats',
];
