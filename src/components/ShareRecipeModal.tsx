import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { DIETARY_LEVEL_LABELS, DIETARY_LIST, MEAL_CATEGORIES } from '../data/dietaryMeta';
import {
  DietaryAssessment,
  DietaryKey,
  DietaryLevel,
  Ingredient,
  MealCategory,
  Recipe,
} from '../types/kitchen';
import { DietaryStatusIcon } from './DietaryStatusIcon';
import { DishImage } from './DishImage';

interface ShareRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (
    recipe: Omit<Recipe, 'id' | 'cookId' | 'createdAt' | 'likesCount' | 'comments'>
  ) => void;
}

const STUDIO_PHOTO_CHOICES = [
  {
    label: 'Pan-Seared Salmon & Greens',
    src: '/src/assets/images/dish_herb_roasted_salmon_1797389081634.jpg',
  },
  {
    label: 'Buckwheat Pear Galette',
    src: '/src/assets/images/dish_buckwheat_pear_galette_1797389081934.jpg',
  },
  {
    label: 'Roasted Cauliflower Soup',
    src: '/src/assets/images/dish_cauliflower_leek_soup_1797389083875.jpg',
  },
  {
    label: 'Chickpea Herb Flatbread',
    src: '/src/assets/images/dish_chickpea_herb_flatbread_1797389082988.jpg',
  },
  {
    label: 'Coconut Chia Parfait',
    src: '/src/assets/images/dish_coconut_chia_parfait_1797389083508.jpg',
  },
  {
    label: 'Tofu & Green Bean Bowl',
    src: '/src/assets/images/dish_miso_ginger_rice_bowl_1797389083354.jpg',
  },
];

const DEFAULT_DIETARY: Record<DietaryKey, DietaryAssessment> = {
  glutenFree: { level: 'safe', note: 'Prepared without wheat, barley, or rye.' },
  celiacSafe: { level: 'adaptable', note: 'Verify certified GF labels and clean prep surfaces.' },
  salicylateFriendly: { level: 'adaptable', note: 'Swap olive oil for cold-pressed sunflower oil if sensitive.' },
  lactoseFree: { level: 'safe', note: 'Contains no cow milk, cream, or soft dairy.' },
  diabetesFriendly: { level: 'safe', note: 'Balanced fiber and protein with minimal refined sugars.' },
};

export function ShareRecipeModal({
  isOpen,
  onClose,
  onPublish,
}: ShareRecipeModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<MealCategory>('Weeknight Mains');
  const [cuisine, setCuisine] = useState('Home Kitchen');
  const [prepMinutes, setPrepMinutes] = useState(15);
  const [cookMinutes, setCookMinutes] = useState(20);
  const [servings, setServings] = useState(4);
  const [description, setDescription] = useState('');
  const [crossContaminationNote, setCrossContaminationNote] = useState(
    'Prepare on freshly washed surfaces with single-ingredient pantry staples.'
  );
  const [image, setImage] = useState(STUDIO_PHOTO_CHOICES[0].src);

  const [dietary, setDietary] = useState<Record<DietaryKey, DietaryAssessment>>(DEFAULT_DIETARY);

  const [calories, setCalories] = useState(320);
  const [carbs, setCarbs] = useState(18);
  const [fiber, setFiber] = useState(5);
  const [sugar, setSugar] = useState(3);
  const [protein, setProtein] = useState(18);
  const [glycemicNote, setGlycemicNote] = useState(
    'Balanced whole-food portion with steady glycemic release.'
  );

  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { id: 'new-ing-1', amount: 1, unit: 'cup', name: '', prepNote: '' },
    { id: 'new-ing-2', amount: 2, unit: 'tbsp', name: '', prepNote: '' },
  ]);
  const [steps, setSteps] = useState<string[]>(['', '']);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const updateDietaryField = (
    key: DietaryKey,
    patch: Partial<DietaryAssessment>
  ) => {
    setDietary((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const updateIngredient = (id: string, patch: Partial<Ingredient>) => {
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedIngredients = ingredients.filter((i) => i.name.trim().length > 0);
    const cleanedSteps = steps.map((s) => s.trim()).filter(Boolean);

    if (!title.trim()) {
      setErrorMsg('Please give your recipe a title before publishing.');
      return;
    }
    if (cleanedIngredients.length === 0) {
      setErrorMsg('Add at least one ingredient so fellow home cooks can follow along.');
      return;
    }
    if (cleanedSteps.length === 0) {
      setErrorMsg('Add at least one preparation step.');
      return;
    }

    onPublish({
      title: title.trim(),
      subtitle:
        subtitle.trim() ||
        'Shared from a home kitchen with full 5-restriction dietary notes',
      category,
      cuisine: cuisine.trim() || 'Home Kitchen',
      image,
      prepMinutes: Math.max(0, Number(prepMinutes) || 0),
      cookMinutes: Math.max(0, Number(cookMinutes) || 0),
      servings: Math.max(1, Number(servings) || 1),
      description:
        description.trim() ||
        'A comforting home-cooked dish flagged transparently for dietary sensitivities.',
      crossContaminationNote:
        crossContaminationNote.trim() ||
        'Use clean cookware and verify ingredient labels.',
      dietary,
      nutrition: {
        calories: Math.max(0, Number(calories) || 0),
        carbs: Math.max(0, Number(carbs) || 0),
        fiber: Math.max(0, Number(fiber) || 0),
        sugar: Math.max(0, Number(sugar) || 0),
        protein: Math.max(0, Number(protein) || 0),
        glycemicNote: glycemicNote.trim() || 'Balanced home-cooked plate.',
      },
      ingredients: cleanedIngredients.map((ing) => ({
        ...ing,
        name: ing.name.trim(),
        unit: ing.unit.trim(),
        prepNote: ing.prepNote?.trim() || undefined,
      })),
      steps: cleanedSteps,
    });

    // Reset form for next share
    setTitle('');
    setSubtitle('');
    setDescription('');
    setErrorMsg('');
    setIngredients([
      { id: `new-ing-${Date.now()}-1`, amount: 1, unit: 'cup', name: '', prepNote: '' },
    ]);
    setSteps(['']);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-950/60 backdrop-blur-[2px] p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white border-b border-zinc-200">
          <div>
            <h2 id="share-modal-title" className="font-display text-xl font-semibold text-zinc-900">
              Share a Recipe with Kindred Kitchen
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Flag friendliness across gluten, celiac, salicylate sensitivity, lactose, and diabetes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-900"
            >
              {errorMsg}
            </div>
          )}

          {/* Basics */}
          <div className="space-y-4">
            <h3 className="font-display text-base font-semibold text-zinc-900">
              01. Dish Overview
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Recipe Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Skillet Herb Chicken with Peeled Pear & Fennel"
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  One-line Summary
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g., Gentle, aromatic weeknight main free of nightshades and dairy"
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MealCategory)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 bg-white focus:outline-none focus:border-emerald-800"
                >
                  {MEAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Cuisine / Style
                </label>
                <input
                  type="text"
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div className="sm:col-span-2 grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Prep (min)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={prepMinutes}
                    onChange={(e) => setPrepMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Cook (min)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cookMinutes}
                    onChange={(e) => setCookMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                    Servings
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={servings}
                    onChange={(e) => setServings(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Cook&apos;s Story & Why It Works
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share why you love this recipe and what makes it gentle or adaptable..."
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800"
                />
              </div>
            </div>
          </div>

          {/* Photo Picker */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-zinc-900">
                02. Dish Photography
              </h3>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-stone-100 hover:bg-stone-200 rounded-lg cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Your Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 border border-zinc-200">
                <DishImage
                  src={image}
                  alt="Selected dish preview"
                  title={title || 'Dish Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-8 grid grid-cols-3 gap-2">
                {STUDIO_PHOTO_CHOICES.map((choice) => {
                  const selected = image === choice.src;
                  return (
                    <button
                      key={choice.src}
                      type="button"
                      onClick={() => setImage(choice.src)}
                      className={`text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-emerald-800 ring-2 ring-emerald-800/30'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-stone-100">
                        <img
                          src={choice.src}
                          alt={choice.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="px-2 py-1 text-[11px] text-zinc-700 truncate bg-white">
                        {choice.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5-Point Dietary Flagger */}
          <div className="space-y-4 pt-4 border-t border-zinc-200">
            <div>
              <h3 className="font-display text-base font-semibold text-zinc-900">
                03. Flag Dietary Friendliness
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Help community members quickly spot whether your dish is safe as written, adaptable with a swap, or contains triggers.
              </p>
            </div>

            <div className="space-y-3">
              {DIETARY_LIST.map((meta) => {
                const current = dietary[meta.key];
                return (
                  <div
                    key={meta.key}
                    className="p-3.5 rounded-xl border border-zinc-200 bg-stone-50/70 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                        <DietaryStatusIcon level={current.level} className="w-4 h-4" />
                        <span>{meta.label}</span>
                      </div>

                      <div className="flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-lg">
                        {(['safe', 'adaptable', 'avoid'] as DietaryLevel[]).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => updateDietaryField(meta.key, { level: lvl })}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                              current.level === lvl
                                ? lvl === 'safe'
                                  ? 'bg-emerald-900 text-white'
                                  : lvl === 'adaptable'
                                  ? 'bg-amber-700 text-white'
                                  : 'bg-zinc-800 text-white'
                                : 'text-zinc-600 hover:text-zinc-900'
                            }`}
                          >
                            {DIETARY_LEVEL_LABELS[lvl].short}
                          </button>
                        ))}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={current.note}
                      onChange={(e) => updateDietaryField(meta.key, { note: e.target.value })}
                      placeholder={`Explain ${meta.label.toLowerCase()} status or swap tip...`}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-800 focus:outline-none focus:border-emerald-800"
                    />
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Cross-Contamination & Label Check Note
              </label>
              <input
                type="text"
                value={crossContaminationNote}
                onChange={(e) => setCrossContaminationNote(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-xs text-zinc-900 focus:outline-none focus:border-emerald-800"
              />
            </div>
          </div>

          {/* Nutrition & Glycemic Snapshot */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <h3 className="font-display text-base font-semibold text-zinc-900">
              04. Glycemic & Nutrition Per Serving
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-600 mb-1">Calories</label>
                <input
                  type="number"
                  min={0}
                  value={calories}
                  onChange={(e) => setCalories(Number(e.target.value))}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-600 mb-1">Total Carbs (g)</label>
                <input
                  type="number"
                  min={0}
                  value={carbs}
                  onChange={(e) => setCarbs(Number(e.target.value))}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-600 mb-1">Fiber (g)</label>
                <input
                  type="number"
                  min={0}
                  value={fiber}
                  onChange={(e) => setFiber(Number(e.target.value))}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-600 mb-1">Sugar (g)</label>
                <input
                  type="number"
                  min={0}
                  value={sugar}
                  onChange={(e) => setSugar(Number(e.target.value))}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-600 mb-1">Protein (g)</label>
                <input
                  type="number"
                  min={0}
                  value={protein}
                  onChange={(e) => setProtein(Number(e.target.value))}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
            <input
              type="text"
              value={glycemicNote}
              onChange={(e) => setGlycemicNote(e.target.value)}
              placeholder="Glycemic note for blood-sugar planning..."
              className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-xs text-zinc-900"
            />
          </div>

          {/* Ingredients */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-zinc-900">
                05. Ingredients *
              </h3>
              <button
                type="button"
                onClick={() =>
                  setIngredients((prev) => [
                    ...prev,
                    { id: `new-ing-${Date.now()}`, amount: 1, unit: '', name: '', prepNote: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-900 hover:text-emerald-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ingredient</span>
              </button>
            </div>

            <div className="space-y-2">
              {ingredients.map((ing) => (
                <div key={ing.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="number"
                    step="0.25"
                    min="0"
                    placeholder="Qty"
                    value={ing.amount ?? ''}
                    onChange={(e) =>
                      updateIngredient(ing.id, {
                        amount: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="col-span-2 rounded-lg border border-zinc-300 px-2.5 py-2 text-xs font-mono tabular-nums"
                  />
                  <input
                    type="text"
                    placeholder="Unit"
                    value={ing.unit}
                    onChange={(e) => updateIngredient(ing.id, { unit: e.target.value })}
                    className="col-span-2 rounded-lg border border-zinc-300 px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Ingredient name (e.g., Certified GF oat flour)"
                    value={ing.name}
                    onChange={(e) => updateIngredient(ing.id, { name: e.target.value })}
                    className="col-span-5 rounded-lg border border-zinc-300 px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Prep (optional)"
                    value={ing.prepNote || ''}
                    onChange={(e) => updateIngredient(ing.id, { prepNote: e.target.value })}
                    className="col-span-2 rounded-lg border border-zinc-300 px-2.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Remove ingredient"
                    onClick={() =>
                      setIngredients((prev) =>
                        prev.length > 1 ? prev.filter((item) => item.id !== ing.id) : prev
                      )
                    }
                    className="col-span-1 flex items-center justify-center p-2 text-zinc-400 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Preparation Steps */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-zinc-900">
                06. Preparation Steps *
              </h3>
              <button
                type="button"
                onClick={() => setSteps((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-900 hover:text-emerald-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Step</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-zinc-500 pt-2.5 w-6 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <textarea
                    rows={2}
                    placeholder={`Describe step ${idx + 1}...`}
                    value={step}
                    onChange={(e) =>
                      setSteps((prev) => prev.map((s, i) => (i === idx ? e.target.value : s)))
                    }
                    className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-emerald-800"
                  />
                  <button
                    type="button"
                    aria-label="Remove step"
                    onClick={() =>
                      setSteps((prev) =>
                        prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                      )
                    }
                    className="p-2 text-zinc-400 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
            >
              Publish Recipe
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
