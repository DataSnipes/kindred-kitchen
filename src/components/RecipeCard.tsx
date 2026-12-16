import { Bookmark, Heart, MessageSquare } from 'lucide-react';
import { DIETARY_LIST } from '../data/dietaryMeta';
import { DietaryKey, HomeCook, Recipe } from '../types/kitchen';
import {
  DietaryStatusIcon,
  getDietaryLevelShortLabel,
  getDietaryLevelTextClass,
} from './DietaryStatusIcon';
import { DishImage } from './DishImage';

interface RecipeCardProps {
  recipe: Recipe;
  cook: HomeCook | undefined;
  isLiked: boolean;
  isSaved: boolean;
  myDietaryNeeds: DietaryKey[];
  onOpenRecipe: (recipeId: string) => void;
  onToggleLike: (recipeId: string) => void;
  onToggleSave: (recipeId: string) => void;
  onSelectCook: (cookId: string) => void;
}

export function RecipeCard({
  recipe,
  cook,
  isLiked,
  isSaved,
  myDietaryNeeds,
  onOpenRecipe,
  onToggleLike,
  onToggleSave,
  onSelectCook,
}: RecipeCardProps) {
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;

  const matchesAllPersonalNeeds =
    myDietaryNeeds.length > 0 &&
    myDietaryNeeds.every(
      (key) => recipe.dietary[key].level === 'safe' || recipe.dietary[key].level === 'adaptable'
    );

  return (
    <article className="group bg-white border border-zinc-200/90 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onOpenRecipe(recipe.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-800"
      >
        <DishImage
          src={recipe.image}
          alt={recipe.title}
          title={recipe.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="truncate">{recipe.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{totalMinutes} min</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums shrink-0">{recipe.nutrition.carbs - recipe.nutrition.fiber}g net carbs</span>
          </div>
          {matchesAllPersonalNeeds && (
            <span className="text-[11px] font-medium text-emerald-900 shrink-0 whitespace-nowrap">
              Matches profile
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenRecipe(recipe.id)}
          className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-800 rounded-sm"
        >
          <h3 className="font-display text-lg font-semibold leading-snug text-zinc-900 group-hover:text-emerald-900 transition-colors line-clamp-2">
            {recipe.title}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-zinc-600 line-clamp-2 leading-relaxed">
          {recipe.subtitle}
        </p>

        {/* Cook attribution */}
        {cook && (
          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectCook(cook.id)}
              className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group/cook focus-visible:outline-2 focus-visible:outline-emerald-800 rounded-sm"
            >
              <span className="w-7 h-7 rounded-full bg-stone-100 border border-zinc-200 flex items-center justify-center text-[11px] font-semibold text-zinc-700 shrink-0">
                {cook.initials}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium text-zinc-900 group-hover/cook:underline truncate">
                  {cook.name}
                </span>
                <span className="block text-[11px] text-zinc-500 truncate">
                  {cook.location}
                </span>
              </span>
            </button>
          </div>
        )}

        {/* 5-Point Dietary Friendliness Ledger (zero pill spam) */}
        <div className="mt-4 pt-3 border-t border-zinc-100">
          <div className="text-[11px] font-medium text-zinc-500 mb-2">
            Dietary Friendliness
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {DIETARY_LIST.map((item) => {
              const assessment = recipe.dietary[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-xs py-0.5"
                >
                  <span className="flex items-center gap-2 text-zinc-700">
                    <DietaryStatusIcon level={assessment.level} />
                    <span>{item.shortLabel}</span>
                  </span>
                  <span className={getDietaryLevelTextClass(assessment.level)}>
                    {getDietaryLevelShortLabel(assessment.level)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social engagement bar */}
        <div className="mt-auto pt-4 mt-4 border-t border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleLike(recipe.id)}
              aria-label={isLiked ? 'Unlike recipe' : 'Like recipe'}
              aria-pressed={isLiked}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 -ml-2 rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-800 ${
                isLiked
                  ? 'text-rose-700 bg-rose-50/70'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <Heart
                className="w-4 h-4"
                strokeWidth={1.75}
                fill={isLiked ? 'currentColor' : 'none'}
              />
              <span className="tabular-nums">{recipe.likesCount}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenRecipe(recipe.id)}
              aria-label={`View ${recipe.comments.length} community notes`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 px-2 py-1.5 rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-800"
            >
              <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
              <span className="tabular-nums">{recipe.comments.length}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(recipe.id)}
              aria-label={isSaved ? 'Remove from Saved Box' : 'Save recipe'}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-800 ${
                isSaved
                  ? 'text-emerald-900 bg-emerald-50'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                strokeWidth={1.75}
                fill={isSaved ? 'currentColor' : 'none'}
              />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
