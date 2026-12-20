import { readStoredValue, writeStoredValue } from '@app/utils/storage';
import { useCallback, useSyncExternalStore } from 'react';

const FAVORITES_STORAGE_KEY = 'windhawk-favorite-mods';
const PIN_FAVORITES_STORAGE_KEY = 'windhawk-pin-favorites-top';

export function readStoredFavorites(): Set<string> {
  const raw = readStoredValue(FAVORITES_STORAGE_KEY);
  if (!raw) {
    return new Set();
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return new Set();
    }
    return new Set(
      parsed.filter(
        (item): item is string => typeof item === 'string' && item.length > 0
      )
    );
  } catch {
    return new Set();
  }
}

export function writeStoredFavorites(favorites: Set<string>): void {
  writeStoredValue(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(favorites)));
}

export function readStoredPinFavorites(): boolean {
  const raw = readStoredValue(PIN_FAVORITES_STORAGE_KEY);
  return raw === null ? true : raw !== 'false';
}

// Module-level reactive store synchronized via React's useSyncExternalStore.
// Keeps state updates StrictMode-safe and guarantees Home & Explore stay in
// sync even if localStorage is restricted in a sandboxed webview.
let favoritesSnapshot: Set<string> = readStoredFavorites();
let pinFavoritesSnapshot: boolean = readStoredPinFavorites();
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getFavoritesSnapshot(): Set<string> {
  return favoritesSnapshot;
}

function getPinFavoritesSnapshot(): boolean {
  return pinFavoritesSnapshot;
}

export function toggleFavoriteMod(modId: string): void {
  const next = new Set(favoritesSnapshot);
  if (next.has(modId)) {
    next.delete(modId);
  } else {
    next.add(modId);
  }
  favoritesSnapshot = next;
  writeStoredFavorites(next);
  notifyListeners();
}

export function setPinFavoritesToTopValue(pin: boolean): void {
  if (pinFavoritesSnapshot === pin) {
    return;
  }
  pinFavoritesSnapshot = pin;
  writeStoredValue(PIN_FAVORITES_STORAGE_KEY, pin ? 'true' : 'false');
  notifyListeners();
}

export function getCurrentFavoritesState(): {
  favorites: string[];
  pinFavoritesToTop: boolean;
} {
  return {
    favorites: Array.from(favoritesSnapshot).sort(),
    pinFavoritesToTop: pinFavoritesSnapshot,
  };
}

export function replaceAllFavorites(
  nextFavorites: string[],
  pinToTop?: boolean
): void {
  const sanitized = new Set(
    nextFavorites.filter((item) => typeof item === 'string' && item.length > 0)
  );
  favoritesSnapshot = sanitized;
  writeStoredFavorites(sanitized);
  if (typeof pinToTop === 'boolean') {
    pinFavoritesSnapshot = pinToTop;
    writeStoredValue(PIN_FAVORITES_STORAGE_KEY, pinToTop ? 'true' : 'false');
  }
  notifyListeners();
}

export function useModFavorites() {
  const favorites = useSyncExternalStore(subscribe, getFavoritesSnapshot);
  const pinFavoritesToTop = useSyncExternalStore(
    subscribe,
    getPinFavoritesSnapshot
  );

  const toggleFavorite = useCallback((modId: string) => {
    toggleFavoriteMod(modId);
  }, []);

  const isFavorite = useCallback(
    (modId: string) => favorites.has(modId),
    [favorites]
  );

  const setPinFavoritesToTop = useCallback((pin: boolean) => {
    setPinFavoritesToTopValue(pin);
  }, []);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    pinFavoritesToTop,
    setPinFavoritesToTop,
  };
}
