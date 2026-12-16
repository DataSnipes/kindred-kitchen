import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Heart,
  ShieldCheck,
  ThumbsUp,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { DIETARY_LEVEL_LABELS, DIETARY_LIST, DIETARY_MAP } from '../data/dietaryMeta';
import { DietaryKey, HomeCook, Recipe } from '../types/kitchen';
import { formatRelativeDate, formatScaledAmount } from '../utils/formatters';
import {
  DietaryStatusIcon,
  getDietaryLevelTextClass,
} from './DietaryStatusIcon';
import { DishImage } from './DishImage';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  cook: HomeCook | undefined;
  isLiked: boolean;
  isSaved: boolean;
  isFollowingCook: boolean;
  helpfulCommentIds: string[];
  currentUserId: string;
  onClose: () => void;
  onToggleLike: (recipeId: string) => void;
  onToggleSave: (recipeId: string) => void;
  onToggleFollowCook: (cookId: string) => void;
  onAddComment: (recipeId: string, text: string, adaptationTag?: DietaryKey) => void;
  onToggleHelpfulComment: (recipeId: string, commentId: string) => void;
}

export function RecipeDetailModal({
  recipe,
  cook,
  isLiked,
  isSaved,
  isFollowingCook,
  helpfulCommentIds,
  currentUserId,
  onClose,
  onToggleLike,
  onToggleSave,
  onToggleFollowCook,
  onAddComment,
  onToggleHelpfulComment,
}: RecipeDetailModalProps) {
  const [scale, setScale] = useState(1);
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);
  const [commentText, setCommentText] = useState('');
  const [adaptationTag, setAdaptationTag] = useState<DietaryKey | ''>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setScale(1);
    setCheckedIngredients([]);
    setCommentText('');
    setAdaptationTag('');
    setCopied(false);
  }, [recipe?.id]);

  useEffect(() => {
    if (!recipe) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recipe, onClose]);

  if (!recipe) return null;

  const netCarbs = Math.max(0, recipe.nutrition.carbs - recipe.nutrition.fiber);

  const toggleIngredientCheck = (id: string) => {
    setCheckedIngredients((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyIngredients = async () => {
    const lines = recipe.ingredients.map((ing) => {
      const qty = formatScaledAmount(ing.amount, scale);
      const prep = ing.prepNote ? ` (${ing.prepNote})` : '';
      return `- ${qty ? `${qty} ` : ''}${ing.unit ? `${ing.unit} ` : ''}${ing.name}${prep}`;
    });
    const text = `${recipe.title} (${Math.round(recipe.servings * scale)} servings)\n\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(recipe.id, commentText, adaptationTag || undefined);
    setCommentText('');
    setAdaptationTag('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-950/60 backdrop-blur-[2px] p-4 sm:p-6 lg:p-10"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
          <div className="flex items-center gap-2 text-xs text-zinc-500 min-w-0 truncate">
            <span className="truncate">{recipe.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{recipe.cuisine}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{formatRelativeDate(recipe.createdAt)}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLike(recipe.id)}
              aria-pressed={isLiked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                isLiked
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <Heart className="w-3.5 h-3.5" fill={isLiked ? 'currentColor' : 'none'} />
              <span className="tabular-nums">{recipe.likesCount}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(recipe.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                isSaved
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close recipe"
              className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hero & Summary */}
        <div className="p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:h-full min-h-[260px] rounded-xl overflow-hidden bg-stone-100">
              <DishImage
                src={recipe.image}
                alt={recipe.title}
                title={recipe.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
              <div>
                <h2
                  id="recipe-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900 leading-tight text-balance"
                >
                  {recipe.title}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {recipe.description}
                </p>
              </div>

              {/* Cook card */}
              {cook && (
                <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-stone-50 border border-zinc-200/80">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-xs font-semibold text-zinc-800 shrink-0">
                      {cook.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-zinc-900 truncate">
                        {cook.name}
                      </div>
                      <div className="text-xs text-zinc-500 truncate">
                        {cook.handle} · {cook.location}
                      </div>
                    </div>
                  </div>

                  {cook.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => onToggleFollowCook(cook.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors shrink-0 cursor-pointer ${
                        isFollowingCook
                          ? 'bg-emerald-900 text-white hover:bg-emerald-800'
                          : 'bg-white border border-zinc-300 text-zinc-800 hover:bg-zinc-100'
                      }`}
                    >
                      {isFollowingCook ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Timing & Nutrition KPI strip */}
              <div className="grid grid-cols-4 gap-3 pt-2 border-t border-zinc-200">
                <div>
                  <div className="text-[11px] text-zinc-500">Prep Time</div>
                  <div className="font-mono text-sm font-medium text-zinc-900 tabular-nums mt-0.5">
                    {recipe.prepMinutes} min
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Cook Time</div>
                  <div className="font-mono text-sm font-medium text-zinc-900 tabular-nums mt-0.5">
                    {recipe.cookMinutes} min
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Net Carbs</div>
                  <div className="font-mono text-sm font-medium text-zinc-900 tabular-nums mt-0.5">
                    {netCarbs}g
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Protein</div>
                  <div className="font-mono text-sm font-medium text-zinc-900 tabular-nums mt-0.5">
                    {recipe.nutrition.protein}g
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Restriction Dietary Compatibility Ledger */}
          <section className="rounded-xl border border-zinc-200 bg-stone-50/70 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-900">
                  Dietary Compatibility Breakdown
                </h3>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Flagged by {cook?.name || 'the cook'} with ingredient and substitution guidance
                </p>
              </div>
              <div className="text-xs text-zinc-600 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0" />
                <span>Per-restriction verified notes</span>
              </div>
            </div>

            <div className="divide-y divide-zinc-200/80 bg-white rounded-lg border border-zinc-200">
              {DIETARY_LIST.map((meta) => {
                const assessment = recipe.dietary[meta.key];
                const levelMeta = DIETARY_LEVEL_LABELS[assessment.level];
                return (
                  <div
                    key={meta.key}
                    className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-start"
                  >
                    <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-2.5">
                      <span className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                        <DietaryStatusIcon level={assessment.level} className="w-4 h-4" />
                        <span>{meta.label}</span>
                      </span>
                      <span className={`text-xs sm:hidden ${getDietaryLevelTextClass(assessment.level)}`}>
                        {levelMeta.label}
                      </span>
                    </div>

                    <div className="hidden sm:block sm:col-span-3">
                      <span className={`text-xs ${getDietaryLevelTextClass(assessment.level)}`}>
                        {levelMeta.label}
                      </span>
                    </div>

                    <p className="sm:col-span-5 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {assessment.note}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-white border border-zinc-200">
                <div className="font-semibold text-zinc-900 mb-1">
                  Cross-Contamination & Prep Note
                </div>
                <p className="text-zinc-600 leading-relaxed">
                  {recipe.crossContaminationNote}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-white border border-zinc-200">
                <div className="font-semibold text-zinc-900 mb-1">
                  Glycemic & Nutrition Snapshot (Per Serving)
                </div>
                <p className="text-zinc-600 leading-relaxed">
                  <span className="font-mono tabular-nums text-zinc-800">
                    {recipe.nutrition.calories} kcal · {recipe.nutrition.carbs}g carbs ·{' '}
                    {recipe.nutrition.fiber}g fiber · {recipe.nutrition.sugar}g sugar
                  </span>
                  <span className="block mt-1">{recipe.nutrition.glycemicNote}</span>
                </p>
              </div>
            </div>
          </section>

          {/* Ingredients & Preparation Steps */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-zinc-900">
                  Ingredients
                </h3>
                <button
                  type="button"
                  onClick={handleCopyIngredients}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 px-2.5 py-1.5 rounded-md border border-zinc-200 hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-800" />
                      <span className="text-emerald-900">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy list</span>
                    </>
                  )}
                </button>
              </div>

              {/* Servings Scaler */}
              <div className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-stone-50 border border-zinc-200">
                <span className="text-xs font-medium text-zinc-700 tabular-nums">
                  Yields {Number((recipe.servings * scale).toFixed(1))} servings
                </span>
                <div className="flex items-center gap-1">
                  {[0.5, 1, 2, 3].map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScale(mult)}
                      className={`px-2 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                        scale === mult
                          ? 'bg-emerald-900 text-white'
                          : 'text-zinc-600 hover:bg-zinc-200/70'
                      }`}
                    >
                      {mult}x
                    </button>
                  ))}
                </div>
              </div>

              <ul className="divide-y divide-zinc-100 border-t border-b border-zinc-200">
                {recipe.ingredients.map((ing) => {
                  const isChecked = checkedIngredients.includes(ing.id);
                  const qty = formatScaledAmount(ing.amount, scale);
                  return (
                    <li key={ing.id}>
                      <label className="flex items-start gap-3 py-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleIngredientCheck(ing.id)}
                          className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-emerald-900 focus:ring-emerald-800 cursor-pointer"
                        />
                        <span
                          className={`text-sm leading-snug transition-colors ${
                            isChecked ? 'line-through text-zinc-400' : 'text-zinc-800'
                          }`}
                        >
                          {qty && (
                            <span className="font-mono font-medium tabular-nums text-zinc-900 mr-1.5">
                              {qty} {ing.unit}
                            </span>
                          )}
                          <span>{ing.name}</span>
                          {ing.prepNote && (
                            <span className="text-zinc-500">, {ing.prepNote}</span>
                          )}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-display text-lg font-semibold text-zinc-900">
                Preparation Method
              </h3>
              <ol className="space-y-4">
                {recipe.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-4">
                    <span className="font-mono text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200/70 w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Community Kitchen Notes & Comments */}
          <section className="pt-6 border-t border-zinc-200 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-zinc-900">
                Community Kitchen Notes ({recipe.comments.length})
              </h3>
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="p-4 rounded-xl bg-stone-50 border border-zinc-200 space-y-3"
            >
              <label htmlFor="kitchen-note-input" className="block text-xs font-medium text-zinc-700">
                Share how this turned out or note a dietary swap you tested
              </label>
              <textarea
                id="kitchen-note-input"
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="e.g., Tested with certified GF sorghum flour and cold sunflower oil—worked beautifully!"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-800"
              />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="adaptation-select" className="text-xs text-zinc-600 shrink-0">
                    Dietary focus (optional):
                  </label>
                  <select
                    id="adaptation-select"
                    value={adaptationTag}
                    onChange={(e) => setAdaptationTag(e.target.value as DietaryKey | '')}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-800 focus:outline-none focus:border-emerald-800"
                  >
                    <option value="">General note</option>
                    {DIETARY_LIST.map((d) => (
                      <option key={d.key} value={d.key}>
                        {d.label} tip
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Post Kitchen Note
                </button>
              </div>
            </form>

            {recipe.comments.length === 0 ? (
              <p className="text-sm text-zinc-500 py-2">
                No kitchen notes yet. Be the first home cook to share an adaptation tip.
              </p>
            ) : (
              <div className="space-y-3">
                {recipe.comments.map((comment) => {
                  const isHelpful = helpfulCommentIds.includes(comment.id);
                  return (
                    <div
                      key={comment.id}
                      className="p-4 rounded-xl border border-zinc-200 bg-white space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-zinc-900">
                            {comment.authorName}
                          </span>
                          <span className="text-zinc-500">{comment.authorHandle}</span>
                          <span aria-hidden="true" className="text-zinc-300">·</span>
                          <span className="text-zinc-500">
                            {formatRelativeDate(comment.createdAt)}
                          </span>
                          {comment.adaptationTag && (
                            <>
                              <span aria-hidden="true" className="text-zinc-300">·</span>
                              <span className="font-medium text-emerald-900">
                                {DIETARY_MAP[comment.adaptationTag].shortLabel} Note
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleHelpfulComment(recipe.id, comment.id)}
                          aria-pressed={isHelpful}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                            isHelpful
                              ? 'bg-emerald-50 text-emerald-900'
                              : 'text-zinc-600 hover:bg-zinc-100'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span className="tabular-nums">Helpful ({comment.helpfulCount})</span>
                        </button>
                      </div>

                      <p className="text-sm text-zinc-700 leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
