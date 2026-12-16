import { ArrowRight, Check, Search, SlidersHorizontal, X } from 'lucide-react';
import { DIETARY_LIST, MEAL_CATEGORIES } from '../data/dietaryMeta';
import { DietaryKey, HomeCook, MealCategory, Recipe } from '../types/kitchen';
import {
  countSafeRestrictions,
  recipeMatchesDietaryFilters,
} from '../utils/formatters';
import { DishImage } from './DishImage';
import { RecipeCard } from './RecipeCard';

export type SortOption = 'popular' | 'newest' | 'quickest' | 'versatile';

interface DiscoverViewProps {
  recipes: Recipe[];
  cooks: HomeCook[];
  likedRecipeIds: string[];
  savedRecipeIds: string[];
  myDietaryNeeds: DietaryKey[];
  searchQuery: string;
  selectedDietary: DietaryKey[];
  includeAdaptable: boolean;
  selectedCategory: MealCategory | 'All';
  selectedCookId: string | null;
  sortBy: SortOption;
  onSearchChange: (q: string) => void;
  onToggleDietaryFilter: (key: DietaryKey) => void;
  onApplyMyProfile: () => void;
  onClearFilters: () => void;
  onToggleIncludeAdaptable: (val: boolean) => void;
  onSelectCategory: (cat: MealCategory | 'All') => void;
  onSelectCookId: (cookId: string | null) => void;
  onSortChange: (sort: SortOption) => void;
  onOpenRecipe: (recipeId: string) => void;
  onToggleLike: (recipeId: string) => void;
  onToggleSave: (recipeId: string) => void;
  onOpenGuide: () => void;
}

export function DiscoverView({
  recipes,
  cooks,
  likedRecipeIds,
  savedRecipeIds,
  myDietaryNeeds,
  searchQuery,
  selectedDietary,
  includeAdaptable,
  selectedCategory,
  selectedCookId,
  sortBy,
  onSearchChange,
  onToggleDietaryFilter,
  onApplyMyProfile,
  onClearFilters,
  onToggleIncludeAdaptable,
  onSelectCategory,
  onSelectCookId,
  onSortChange,
  onOpenRecipe,
  onToggleLike,
  onToggleSave,
  onOpenGuide,
}: DiscoverViewProps) {
  const getCook = (cookId: string) => cooks.find((c) => c.id === cookId);

  const featuredRecipe =
    recipes.find((r) => countSafeRestrictions(r) === 5) || recipes[0];
  const featuredCook = featuredRecipe ? getCook(featuredRecipe.cookId) : undefined;

  const filteredCook = selectedCookId ? getCook(selectedCookId) : undefined;

  const filteredRecipes = recipes
    .filter((recipe) => {
      if (selectedCookId && recipe.cookId !== selectedCookId) return false;
      if (selectedCategory !== 'All' && recipe.category !== selectedCategory) return false;
      if (!recipeMatchesDietaryFilters(recipe, selectedDietary, includeAdaptable)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const cookName = getCook(recipe.cookId)?.name.toLowerCase() || '';
        const matchesText =
          recipe.title.toLowerCase().includes(q) ||
          recipe.subtitle.toLowerCase().includes(q) ||
          recipe.cuisine.toLowerCase().includes(q) ||
          cookName.includes(q) ||
          recipe.ingredients.some((i) => i.name.toLowerCase().includes(q));
        if (!matchesText) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'popular') return b.likesCount - a.likesCount;
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'quickest') {
        return a.prepMinutes + a.cookMinutes - (b.prepMinutes + b.cookMinutes);
      }
      return countSafeRestrictions(b) - countSafeRestrictions(a);
    });

  const fiveWaySafeCount = recipes.filter((r) => countSafeRestrictions(r) === 5).length;
  const totalNotesCount = recipes.reduce((sum, r) => sum + r.comments.length, 0);

  const hasActiveFilters =
    selectedDietary.length > 0 ||
    selectedCategory !== 'All' ||
    Boolean(selectedCookId) ||
    searchQuery.trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Editorial Split Hero */}
      <section className="bg-white border border-zinc-200/90 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div>
              <div className="text-xs font-medium text-emerald-900 mb-3">
                Community Recipe Exchange
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-zinc-900 leading-[1.12] tracking-tight text-balance">
                Home cooking flagged clearly for every table
              </h1>
              <p className="mt-4 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl">
                Share comforting recipes and honest ingredient notes across gluten-free, celiac-safe, low-salicylate, lactose-free, and diabetes-friendly kitchens.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {featuredRecipe && (
                <button
                  type="button"
                  onClick={() => onOpenRecipe(featuredRecipe.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Inspect Featured Dish</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-sm font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Read Dietary Standards
              </button>
            </div>
          </div>

          {featuredRecipe && (
            <button
              type="button"
              onClick={() => onOpenRecipe(featuredRecipe.id)}
              className="lg:col-span-6 relative min-h-[260px] lg:h-full bg-stone-100 text-left group cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-emerald-800"
            >
              <DishImage
                src={featuredRecipe.image}
                alt={featuredRecipe.title}
                title={featuredRecipe.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <div className="text-xs text-emerald-200 font-medium mb-1">
                  Featured 5-Restriction Safe Recipe · {featuredCook?.name}
                </div>
                <div className="font-display text-lg sm:text-xl font-semibold leading-snug">
                  {featuredRecipe.title}
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Full-width 4-column community ledger strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 border-t border-zinc-200 bg-stone-50/60">
          <div className="px-6 py-4">
            <div className="text-xs text-zinc-500">Shared Recipes</div>
            <div className="font-mono text-lg font-medium text-zinc-900 tabular-nums mt-0.5">
              {recipes.length}
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-zinc-500">All-5 Safe Dishes</div>
            <div className="font-mono text-lg font-medium text-emerald-900 tabular-nums mt-0.5">
              {fiveWaySafeCount}
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-zinc-500">Home Cooks</div>
            <div className="font-mono text-lg font-medium text-zinc-900 tabular-nums mt-0.5">
              {cooks.length}
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-zinc-500">Kitchen Adaptation Notes</div>
            <div className="font-mono text-lg font-medium text-zinc-900 tabular-nums mt-0.5">
              {totalNotesCount}
            </div>
          </div>
        </div>
      </section>

      {/* Dietary & Search Filter Console */}
      <section aria-label="Recipe filters" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search input */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search recipes, ingredients (e.g. pear, buckwheat), or cooks..."
              className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-9 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-800"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Safe-only vs Adaptable segmented control */}
            <div className="inline-flex items-center p-1 bg-zinc-200/70 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => onToggleIncludeAdaptable(true)}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  includeAdaptable
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Safe &amp; Adaptable
              </button>
              <button
                type="button"
                onClick={() => onToggleIncludeAdaptable(false)}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  !includeAdaptable
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Safe Only
              </button>
            </div>

            {/* Sort control */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
              <select
                aria-label="Sort recipes"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 focus:outline-none focus:border-emerald-800 cursor-pointer"
              >
                <option value="popular">Most Liked</option>
                <option value="newest">Newest Shared</option>
                <option value="quickest">Quickest Prep</option>
                <option value="versatile">Most Dietary-Safe</option>
              </select>
            </div>
          </div>
        </div>

        {/* 5-Restriction Dietary Filter Bar */}
        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-800">
              Filter by Dietary Restriction
            </span>
            <div className="flex items-center gap-3">
              {myDietaryNeeds.length > 0 && (
                <button
                  type="button"
                  onClick={onApplyMyProfile}
                  className="text-xs font-medium text-emerald-900 hover:text-emerald-800 underline underline-offset-2 cursor-pointer"
                >
                  Apply My Profile ({myDietaryNeeds.length})
                </button>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer"
                >
                  Reset all
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DIETARY_LIST.map((item) => {
              const active = selectedDietary.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleDietaryFilter(item.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-900 text-white border-emerald-900'
                      : 'bg-stone-50 text-zinc-700 border-zinc-200 hover:bg-stone-100'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
            }`}
          >
            All Recipes
          </button>
          {MEAL_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === category
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredCook && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
            <span>
              Showing recipes shared by <strong>{filteredCook.name}</strong> ({filteredCook.specialty})
            </span>
            <button
              type="button"
              onClick={() => onSelectCookId(null)}
              className="font-medium underline cursor-pointer shrink-0"
            >
              Show all cooks
            </button>
          </div>
        )}
      </section>

      {/* Recipe Grid */}
      <section aria-label="Community recipe feed">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-zinc-900">
            Community Feed
          </h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            Showing {filteredRecipes.length} of {recipes.length} recipes
          </span>
        </div>

        {filteredRecipes.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-3">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              No matching recipes found
            </h3>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              Try switching to &ldquo;Safe &amp; Adaptable&rdquo; or clearing one of your dietary filters to see dishes with simple pantry swaps.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-2 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                cook={getCook(recipe.cookId)}
                isLiked={likedRecipeIds.includes(recipe.id)}
                isSaved={savedRecipeIds.includes(recipe.id)}
                myDietaryNeeds={myDietaryNeeds}
                onOpenRecipe={onOpenRecipe}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
                onSelectCook={(cookId) => onSelectCookId(cookId)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
