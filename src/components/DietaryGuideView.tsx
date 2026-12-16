import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { DIETARY_LIST } from '../data/dietaryMeta';
import { DietaryKey, Recipe } from '../types/kitchen';

interface DietaryGuideViewProps {
  recipes: Recipe[];
  onFilterByDietary: (key: DietaryKey) => void;
}

export function DietaryGuideView({
  recipes,
  onFilterByDietary,
}: DietaryGuideViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl">
        <div className="text-xs font-medium text-emerald-900 mb-2">
          Shared Table Standards
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 text-balance leading-tight">
          How Kindred Kitchen flags recipes across five dietary needs
        </h1>
        <p className="mt-3 text-base text-zinc-600 leading-relaxed">
          Every home cook evaluates dishes for natural compatibility, kitchen cross-contact risk, and simple ingredient swaps—so guests managing allergies, intolerances, or blood glucose eat with confidence.
        </p>
      </div>

      {/* Three-level legend */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="text-sm font-semibold text-emerald-900 mb-1">
            Safe as Written
          </div>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Core ingredients naturally meet the restriction without special substitutions.
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="text-sm font-semibold text-amber-800 mb-1">
            Easily Adaptable
          </div>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Requires one or two tested pantry swaps (such as tamari for soy sauce or sunflower oil for olive oil).
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="text-sm font-semibold text-zinc-800 mb-1">
            Contains Triggers
          </div>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Relies on foundational ingredients that conflict with the dietary profile; flagged transparently so you can skip safely.
          </p>
        </div>
      </div>

      {/* Detailed 5-restriction reference cards */}
      <div className="space-y-6">
        {DIETARY_LIST.map((meta, index) => {
          const safeCount = recipes.filter((r) => r.dietary[meta.key].level === 'safe').length;
          const adaptableCount = recipes.filter(
            (r) => r.dietary[meta.key].level === 'adaptable'
          ).length;

          return (
            <section
              key={meta.key}
              className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="max-w-2xl">
                  <div className="text-xs font-mono text-zinc-500 tabular-nums mb-1">
                    0{index + 1}. Dietary Standard
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-zinc-900">
                    {meta.label}
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                    {meta.summary}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <div className="text-xs text-zinc-500 tabular-nums">
                    {safeCount} safe · {adaptableCount} adaptable recipes
                  </div>
                  <button
                    type="button"
                    onClick={() => onFilterByDietary(meta.key)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Browse {meta.shortLabel} Recipes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    <span>Common Kitchen Watchouts</span>
                  </div>
                  <ul className="space-y-2 text-sm text-zinc-600">
                    {meta.kitchenWatchouts.map((w, i) => (
                      <li key={i} className="leading-relaxed">
                        · {w}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-7 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                    <span>Tested Home-Cook Swaps</span>
                  </div>
                  <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl bg-stone-50/50">
                    {meta.safeSwaps.map((swap, i) => (
                      <div
                        key={i}
                        className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-4 text-xs sm:text-sm"
                      >
                        <div className="text-zinc-500">
                          <span className="font-medium text-zinc-700">Instead of:</span>{' '}
                          {swap.avoid}
                        </div>
                        <div className="text-emerald-900 font-medium">
                          Use: {swap.useInstead}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 text-xs text-zinc-600">
                <span className="font-semibold text-zinc-900">Prep Protocol: </span>
                {meta.prepProtocol}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
