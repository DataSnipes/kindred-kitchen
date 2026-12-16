import { useState } from 'react';
import { DietaryGuideView } from './components/DietaryGuideView';
import { DiscoverView, SortOption } from './components/DiscoverView';
import { Header } from './components/Header';
import { HomeCooksView } from './components/HomeCooksView';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { SavedBoxView } from './components/SavedBoxView';
import { ShareRecipeModal } from './components/ShareRecipeModal';
import { useKitchenStore } from './hooks/useKitchenStore';
import { AppView, DietaryKey, MealCategory } from './types/kitchen';

export default function App() {
  const {
    state,
    toggleLike,
    toggleSave,
    toggleFollowCook,
    addComment,
    toggleHelpfulComment,
    publishRecipe,
    toggleMyDietaryNeed,
    updateUserProfile,
  } = useKitchenStore();

  const [activeView, setActiveView] = useState<AppView>('discover');
  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  // Feed filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDietary, setSelectedDietary] = useState<DietaryKey[]>([]);
  const [includeAdaptable, setIncludeAdaptable] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<MealCategory | 'All'>('All');
  const [selectedCookId, setSelectedCookId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const activeRecipe =
    state.recipes.find((r) => r.id === activeRecipeId) || null;
  const activeRecipeCook = activeRecipe
    ? state.cooks.find((c) => c.id === activeRecipe.cookId)
    : undefined;

  const handleToggleDietaryFilter = (key: DietaryKey) => {
    setSelectedDietary((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedDietary([]);
    setSelectedCategory('All');
    setSelectedCookId(null);
    setIncludeAdaptable(true);
  };

  const handleFilterFromGuide = (key: DietaryKey) => {
    setSelectedDietary([key]);
    setSelectedCategory('All');
    setSelectedCookId(null);
    setActiveView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewCookRecipes = (cookId: string) => {
    setSelectedCookId(cookId);
    setActiveView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f4] text-zinc-900">
      <Header
        activeView={activeView}
        savedCount={state.savedRecipeIds.length}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenComposer={() => setIsComposerOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'discover' && (
          <DiscoverView
            recipes={state.recipes}
            cooks={state.cooks}
            likedRecipeIds={state.likedRecipeIds}
            savedRecipeIds={state.savedRecipeIds}
            myDietaryNeeds={state.userProfile.myDietaryNeeds}
            searchQuery={searchQuery}
            selectedDietary={selectedDietary}
            includeAdaptable={includeAdaptable}
            selectedCategory={selectedCategory}
            selectedCookId={selectedCookId}
            sortBy={sortBy}
            onSearchChange={setSearchQuery}
            onToggleDietaryFilter={handleToggleDietaryFilter}
            onApplyMyProfile={() => setSelectedDietary(state.userProfile.myDietaryNeeds)}
            onClearFilters={handleClearFilters}
            onToggleIncludeAdaptable={setIncludeAdaptable}
            onSelectCategory={setSelectedCategory}
            onSelectCookId={setSelectedCookId}
            onSortChange={setSortBy}
            onOpenRecipe={(id) => setActiveRecipeId(id)}
            onToggleLike={toggleLike}
            onToggleSave={toggleSave}
            onOpenGuide={() => {
              setActiveView('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'guide' && (
          <DietaryGuideView
            recipes={state.recipes}
            onFilterByDietary={handleFilterFromGuide}
          />
        )}

        {activeView === 'cooks' && (
          <HomeCooksView
            cooks={state.cooks}
            recipes={state.recipes}
            followingCookIds={state.followingCookIds}
            userProfile={state.userProfile}
            onToggleFollowCook={toggleFollowCook}
            onViewCookRecipes={handleViewCookRecipes}
            onToggleMyDietaryNeed={toggleMyDietaryNeed}
            onUpdateUserProfile={updateUserProfile}
          />
        )}

        {activeView === 'saved' && (
          <SavedBoxView
            recipes={state.recipes}
            cooks={state.cooks}
            savedRecipeIds={state.savedRecipeIds}
            likedRecipeIds={state.likedRecipeIds}
            myDietaryNeeds={state.userProfile.myDietaryNeeds}
            currentUserId={state.userProfile.id}
            onOpenRecipe={(id) => setActiveRecipeId(id)}
            onToggleLike={toggleLike}
            onToggleSave={toggleSave}
            onSelectCook={handleViewCookRecipes}
            onExploreDiscover={() => setActiveView('discover')}
            onOpenComposer={() => setIsComposerOpen(true)}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            <span className="font-display text-sm font-semibold text-zinc-900 mr-2">
              Kindred Kitchen
            </span>
            <span>
              Community-shared recipes for gluten-free, celiac-safe, low-salicylate, lactose-free, and diabetes-friendly tables.
            </span>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveView('guide');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Dietary Guide
            </button>
            <button
              type="button"
              onClick={() => setIsComposerOpen(true)}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Share a Recipe
            </button>
          </div>
        </div>
      </footer>

      <RecipeDetailModal
        recipe={activeRecipe}
        cook={activeRecipeCook}
        isLiked={activeRecipe ? state.likedRecipeIds.includes(activeRecipe.id) : false}
        isSaved={activeRecipe ? state.savedRecipeIds.includes(activeRecipe.id) : false}
        isFollowingCook={
          activeRecipeCook ? state.followingCookIds.includes(activeRecipeCook.id) : false
        }
        helpfulCommentIds={state.helpfulCommentIds}
        currentUserId={state.userProfile.id}
        onClose={() => setActiveRecipeId(null)}
        onToggleLike={toggleLike}
        onToggleSave={toggleSave}
        onToggleFollowCook={toggleFollowCook}
        onAddComment={addComment}
        onToggleHelpfulComment={toggleHelpfulComment}
      />

      <ShareRecipeModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onPublish={(newRecipe) => {
          const id = publishRecipe(newRecipe);
          setActiveView('discover');
          setActiveRecipeId(id);
        }}
      />
    </div>
  );
}
