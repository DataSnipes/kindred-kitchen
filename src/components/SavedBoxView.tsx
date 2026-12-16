import { Bookmark, Plus } from 'lucide-react';
import { DietaryKey, HomeCook, Recipe } from '../types/kitchen';
import { RecipeCard } from './RecipeCard';

interface SavedBoxViewProps {
  recipes: Recipe[];
  cooks: HomeCook[];
  savedRecipeIds: string[];
  likedRecipeIds: string[];
  myDietaryNeeds: DietaryKey[];
  currentUserId: string;
  onOpenRecipe: (recipeId: string) => void;
  onToggleLike: (recipeId: string) => void;
  onToggleSave: (recipeId: string) => void;
  onSelectCook: (cookId: string) => void;
  onExploreDiscover: () => void;
  onOpenComposer: () => void;
}

export function SavedBoxView({
  recipes,
  cooks,
  savedRecipeIds,
  likedRecipeIds,
  myDietaryNeeds,
  currentUserId,
  onOpenRecipe,
  onToggleLike,
  onToggleSave,
  onSelectCook,
  onExploreDiscover,
  onOpenComposer,
}: SavedBoxViewProps) {
  const savedRecipes = recipes.filter((r) => savedRecipeIds.includes(r.id));
  const mySharedRecipes = recipes.filter((r) => r.cookId === currentUserId);

  const getCook = (cookId: string) => cooks.find((c) => c.id === cookId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
          <div>
            <div className="text-xs font-medium text-emerald-900 mb-1">
              Personal Recipe Box
            </div>
            <h1 className="font-display text-3xl font-semibold text-zinc-900">
              Saved Recipes ({savedRecipes.length})
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Your bookmarked dishes ready for weeknight cooking, stored right in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreDiscover}
            className="text-sm font-medium text-emerald-900 hover:text-emerald-800 cursor-pointer self-start sm:self-auto"
          >
            Browse more recipes →
          </button>
        </div>

        {savedRecipes.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center space-y-3">
            <Bookmark className="w-8 h-8 text-zinc-400 mx-auto" strokeWidth={1.5} />
            <h2 className="font-display text-xl font-semibold text-zinc-900">
              Your recipe box is empty
            </h2>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              Save any community dish from the Discover feed to keep its ingredients and dietary swap notes handy.
            </p>
            <button
              type="button"
              onClick={onExploreDiscover}
              className="mt-2 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg cursor-pointer"
            >
              Explore Community Recipes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                cook={getCook(recipe.cookId)}
                isLiked={likedRecipeIds.includes(recipe.id)}
                isSaved={true}
                myDietaryNeeds={myDietaryNeeds}
                onOpenRecipe={onOpenRecipe}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
                onSelectCook={onSelectCook}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-6 pt-4 border-t border-zinc-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              Recipes You&apos;ve Shared ({mySharedRecipes.length})
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Dishes you published to Kindred Kitchen with your dietary flags.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Share Another Recipe</span>
          </button>
        </div>

        {mySharedRecipes.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-sm text-zinc-600">
            You haven&apos;t published a recipe yet. Click &ldquo;Share Recipe&rdquo; anytime to contribute a favorite dish and flag its dietary friendliness.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mySharedRecipes.map((recipe) => (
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
                onSelectCook={onSelectCook}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
