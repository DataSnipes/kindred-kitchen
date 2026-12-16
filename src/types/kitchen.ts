export type DietaryKey =
  | 'glutenFree'
  | 'celiacSafe'
  | 'salicylateFriendly'
  | 'lactoseFree'
  | 'diabetesFriendly';

export type DietaryLevel = 'safe' | 'adaptable' | 'avoid';

export interface DietaryAssessment {
  level: DietaryLevel;
  note: string;
}

export type MealCategory =
  | 'Weeknight Mains'
  | 'Baking & Bread'
  | 'Soups & Bowls'
  | 'Breakfast'
  | 'Sweet Treats';

export interface Ingredient {
  id: string;
  amount: number | null;
  unit: string;
  name: string;
  prepNote?: string;
}

export interface NutritionInfo {
  calories: number;
  carbs: number;
  fiber: number;
  sugar: number;
  protein: number;
  glycemicNote: string;
}

export interface RecipeComment {
  id: string;
  authorName: string;
  authorHandle: string;
  text: string;
  adaptationTag?: DietaryKey;
  createdAt: string;
  helpfulCount: number;
}

export interface HomeCook {
  id: string;
  name: string;
  handle: string;
  location: string;
  specialty: string;
  bio: string;
  focusRestrictions: DietaryKey[];
  followersCount: number;
  initials: string;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  category: MealCategory;
  cuisine: string;
  image: string;
  cookId: string;
  createdAt: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  description: string;
  crossContaminationNote: string;
  dietary: Record<DietaryKey, DietaryAssessment>;
  nutrition: NutritionInfo;
  ingredients: Ingredient[];
  steps: string[];
  likesCount: number;
  comments: RecipeComment[];
}

export type AppView = 'discover' | 'guide' | 'cooks' | 'saved';

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  location: string;
  bio: string;
  myDietaryNeeds: DietaryKey[];
}

export interface KitchenStoreState {
  recipes: Recipe[];
  cooks: HomeCook[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  followingCookIds: string[];
  helpfulCommentIds: string[];
  userProfile: UserProfile;
}
