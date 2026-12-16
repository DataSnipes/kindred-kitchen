import { useState } from 'react';
import { ArrowRight, Check, UserCheck, UserPlus } from 'lucide-react';
import { DIETARY_LIST, DIETARY_MAP } from '../data/dietaryMeta';
import { DietaryKey, HomeCook, Recipe, UserProfile } from '../types/kitchen';

interface HomeCooksViewProps {
  cooks: HomeCook[];
  recipes: Recipe[];
  followingCookIds: string[];
  userProfile: UserProfile;
  onToggleFollowCook: (cookId: string) => void;
  onViewCookRecipes: (cookId: string) => void;
  onToggleMyDietaryNeed: (key: DietaryKey) => void;
  onUpdateUserProfile: (patch: Partial<UserProfile>) => void;
}

export function HomeCooksView({
  cooks,
  recipes,
  followingCookIds,
  userProfile,
  onToggleFollowCook,
  onViewCookRecipes,
  onToggleMyDietaryNeed,
  onUpdateUserProfile,
}: HomeCooksViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(userProfile.name);
  const [draftLocation, setDraftLocation] = useState(userProfile.location);
  const [draftBio, setDraftBio] = useState(userProfile.bio);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUserProfile({
      name: draftName.trim() || userProfile.name,
      location: draftLocation.trim() || userProfile.location,
      bio: draftBio.trim() || userProfile.bio,
    });
    setEditingProfile(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* My Kitchen Dietary Profile */}
      <section className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-zinc-200">
          <div>
            <div className="text-xs font-medium text-emerald-900 mb-1">
              Your Kitchen Profile
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900">
              {userProfile.name}
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              {userProfile.handle} · {userProfile.location}
            </p>
            <p className="text-sm text-zinc-600 mt-2 max-w-2xl leading-relaxed">
              {userProfile.bio}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftName(userProfile.name);
              setDraftLocation(userProfile.location);
              setDraftBio(userProfile.bio);
              setEditingProfile((v) => !v);
            }}
            className="px-4 py-2 text-xs font-medium text-zinc-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors self-start cursor-pointer whitespace-nowrap"
          >
            {editingProfile ? 'Close Editor' : 'Edit Profile'}
          </button>
        </div>

        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="p-4 rounded-xl bg-stone-50 border border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                City / Region
              </label>
              <input
                type="text"
                value={draftLocation}
                onChange={(e) => setDraftLocation(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Kitchen Bio
              </label>
              <input
                type="text"
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-emerald-900 hover:bg-emerald-800 rounded-lg cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        <div>
          <div className="text-xs font-semibold text-zinc-900 mb-1">
            My Household Dietary Needs
          </div>
          <p className="text-xs text-zinc-500 mb-3">
            Select the restrictions you cook for—matching dishes will automatically highlight across the feed.
          </p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_LIST.map((item) => {
              const active = userProfile.myDietaryNeeds.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleMyDietaryNeed(item.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-900 text-white border-emerald-900'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:bg-stone-50'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community Home Cooks Directory */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900">
            Community Home Cooks
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-zinc-600 max-w-2xl">
            Follow fellow cooks navigating gluten, celiac cross-contact, salicylate sensitivity, lactose intolerance, and blood-sugar balance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cooks.map((cook) => {
            const isFollowing = followingCookIds.includes(cook.id);
            const cookRecipesCount = recipes.filter((r) => r.cookId === cook.id).length;
            const isSelf = cook.id === userProfile.id;

            return (
              <article
                key={cook.id}
                className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-full bg-stone-100 border border-zinc-200 flex items-center justify-center font-display text-base font-semibold text-zinc-800 shrink-0">
                        {cook.initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-semibold text-zinc-900 truncate">
                          {cook.name}
                        </h3>
                        <div className="text-xs text-zinc-500 truncate">
                          {cook.handle} · {cook.location}
                        </div>
                      </div>
                    </div>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => onToggleFollowCook(cook.id)}
                        aria-pressed={isFollowing}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors shrink-0 cursor-pointer ${
                          isFollowing
                            ? 'bg-emerald-900 text-white hover:bg-emerald-800'
                            : 'bg-white border border-zinc-300 text-zinc-800 hover:bg-stone-50'
                        }`}
                      >
                        {isFollowing ? (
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

                  <div>
                    <div className="text-xs font-medium text-emerald-900 mb-1">
                      {cook.specialty}
                    </div>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {cook.bio}
                    </p>
                  </div>

                  {cook.focusRestrictions.length > 0 && (
                    <div className="text-xs text-zinc-500 pt-2 border-t border-zinc-100">
                      <span className="font-medium text-zinc-700">Focus: </span>
                      {cook.focusRestrictions
                        .map((k) => DIETARY_MAP[k].shortLabel)
                        .join(' · ')}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="text-zinc-500 tabular-nums">
                    {cook.followersCount} followers · {cookRecipesCount}{' '}
                    {cookRecipesCount === 1 ? 'recipe' : 'recipes'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onViewCookRecipes(cook.id)}
                    className="inline-flex items-center gap-1 font-medium text-emerald-900 hover:text-emerald-800 cursor-pointer"
                  >
                    <span>View Recipes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
