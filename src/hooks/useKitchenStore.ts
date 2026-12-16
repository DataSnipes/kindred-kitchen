import { useEffect, useState } from 'react';
import { INITIAL_STORE_STATE } from '../data/seedKitchen';
import { DietaryKey, KitchenStoreState, Recipe, UserProfile } from '../types/kitchen';

const STORAGE_KEY = 'kindred_kitchen_store_v1';

function loadInitialState(): KitchenStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STORE_STATE;
    const parsed = JSON.parse(raw) as Partial<KitchenStoreState>;
    if (!parsed || !Array.isArray(parsed.recipes) || !Array.isArray(parsed.cooks)) {
      return INITIAL_STORE_STATE;
    }
    return {
      ...INITIAL_STORE_STATE,
      ...parsed,
      userProfile: {
        ...INITIAL_STORE_STATE.userProfile,
        ...(parsed.userProfile || {}),
      },
    };
  } catch {
    return INITIAL_STORE_STATE;
  }
}

export function useKitchenStore() {
  const [state, setState] = useState<KitchenStoreState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  const toggleLike = (recipeId: string) => {
    setState((prev) => {
      const alreadyLiked = prev.likedRecipeIds.includes(recipeId);
      return {
        ...prev,
        likedRecipeIds: alreadyLiked
          ? prev.likedRecipeIds.filter((id) => id !== recipeId)
          : [...prev.likedRecipeIds, recipeId],
        recipes: prev.recipes.map((r) =>
          r.id === recipeId
            ? { ...r, likesCount: Math.max(0, r.likesCount + (alreadyLiked ? -1 : 1)) }
            : r
        ),
      };
    });
  };

  const toggleSave = (recipeId: string) => {
    setState((prev) => {
      const alreadySaved = prev.savedRecipeIds.includes(recipeId);
      return {
        ...prev,
        savedRecipeIds: alreadySaved
          ? prev.savedRecipeIds.filter((id) => id !== recipeId)
          : [...prev.savedRecipeIds, recipeId],
      };
    });
  };

  const toggleFollowCook = (cookId: string) => {
    setState((prev) => {
      const alreadyFollowing = prev.followingCookIds.includes(cookId);
      return {
        ...prev,
        followingCookIds: alreadyFollowing
          ? prev.followingCookIds.filter((id) => id !== cookId)
          : [...prev.followingCookIds, cookId],
        cooks: prev.cooks.map((c) =>
          c.id === cookId
            ? { ...c, followersCount: Math.max(0, c.followersCount + (alreadyFollowing ? -1 : 1)) }
            : c
        ),
      };
    });
  };

  const addComment = (recipeId: string, text: string, adaptationTag?: DietaryKey) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setState((prev) => {
      const newComment = {
        id: `comment-${Date.now()}`,
        authorName: prev.userProfile.name,
        authorHandle: prev.userProfile.handle,
        text: trimmed,
        adaptationTag,
        createdAt: new Date().toISOString(),
        helpfulCount: 0,
      };
      return {
        ...prev,
        recipes: prev.recipes.map((r) =>
          r.id === recipeId ? { ...r, comments: [newComment, ...r.comments] } : r
        ),
      };
    });
  };

  const toggleHelpfulComment = (recipeId: string, commentId: string) => {
    setState((prev) => {
      const alreadyHelpful = prev.helpfulCommentIds.includes(commentId);
      return {
        ...prev,
        helpfulCommentIds: alreadyHelpful
          ? prev.helpfulCommentIds.filter((id) => id !== commentId)
          : [...prev.helpfulCommentIds, commentId],
        recipes: prev.recipes.map((r) =>
          r.id === recipeId
            ? {
                ...r,
                comments: r.comments.map((c) =>
                  c.id === commentId
                    ? { ...c, helpfulCount: Math.max(0, c.helpfulCount + (alreadyHelpful ? -1 : 1)) }
                    : c
                ),
              }
            : r
        ),
      };
    });
  };

  const publishRecipe = (recipeInput: Omit<Recipe, 'id' | 'cookId' | 'createdAt' | 'likesCount' | 'comments'>) => {
    const newId = `rec-${Date.now()}`;
    setState((prev) => {
      const userCookExists = prev.cooks.some((c) => c.id === prev.userProfile.id);
      const updatedCooks = userCookExists
        ? prev.cooks
        : [
            {
              id: prev.userProfile.id,
              name: prev.userProfile.name,
              handle: prev.userProfile.handle,
              location: prev.userProfile.location,
              specialty: 'Community Home Cook',
              bio: prev.userProfile.bio,
              focusRestrictions: prev.userProfile.myDietaryNeeds,
              followersCount: 1,
              initials: prev.userProfile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase(),
            },
            ...prev.cooks,
          ];

      const createdRecipe: Recipe = {
        ...recipeInput,
        id: newId,
        cookId: prev.userProfile.id,
        createdAt: new Date().toISOString(),
        likesCount: 1,
        comments: [],
      };

      return {
        ...prev,
        cooks: updatedCooks,
        recipes: [createdRecipe, ...prev.recipes],
        savedRecipeIds: [newId, ...prev.savedRecipeIds],
      };
    });
    return newId;
  };

  const toggleMyDietaryNeed = (key: DietaryKey) => {
    setState((prev) => {
      const exists = prev.userProfile.myDietaryNeeds.includes(key);
      const nextNeeds = exists
        ? prev.userProfile.myDietaryNeeds.filter((k) => k !== key)
        : [...prev.userProfile.myDietaryNeeds, key];
      return {
        ...prev,
        userProfile: {
          ...prev.userProfile,
          myDietaryNeeds: nextNeeds,
        },
        cooks: prev.cooks.map((c) =>
          c.id === prev.userProfile.id ? { ...c, focusRestrictions: nextNeeds } : c
        ),
      };
    });
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => {
      const nextProfile = { ...prev.userProfile, ...patch };
      return {
        ...prev,
        userProfile: nextProfile,
        cooks: prev.cooks.map((c) =>
          c.id === prev.userProfile.id
            ? {
                ...c,
                name: nextProfile.name,
                handle: nextProfile.handle,
                location: nextProfile.location,
                bio: nextProfile.bio,
                focusRestrictions: nextProfile.myDietaryNeeds,
              }
            : c
        ),
      };
    });
  };

  return {
    state,
    toggleLike,
    toggleSave,
    toggleFollowCook,
    addComment,
    toggleHelpfulComment,
    publishRecipe,
    toggleMyDietaryNeed,
    updateUserProfile,
  };
}
