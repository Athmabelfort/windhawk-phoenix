import { readStoredValue, writeStoredValue } from '@app/utils/storage';
import { useCallback, useSyncExternalStore } from 'react';
import { type InstalledModEntry } from '../shared/installedMod';
import { modIsRunning } from '../shared/nukedMod';

const PROFILES_STORAGE_KEY = 'windhawk-phoenix-mod-profiles';
const ACTIVE_PROFILE_STORAGE_KEY = 'windhawk-phoenix-active-profile';
const SAFE_PAUSE_STORAGE_KEY = 'windhawk-phoenix-safe-pause';

export interface ModProfile {
  id: string;
  name: string;
  enabledModIds: string[];
  updatedAt: string;
}

export interface SafePauseSnapshot {
  pausedAt: string;
  previouslyEnabledModIds: string[];
}

interface ModProfilesState {
  profiles: ModProfile[];
  activeProfileId: string | null;
  safePause: SafePauseSnapshot | null;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

export function readStoredProfiles(): ModProfile[] {
  const raw = readStoredValue(PROFILES_STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is ModProfile =>
        !!item &&
        typeof item === 'object' &&
        typeof (item as ModProfile).id === 'string' &&
        typeof (item as ModProfile).name === 'string' &&
        isStringArray((item as ModProfile).enabledModIds) &&
        typeof (item as ModProfile).updatedAt === 'string'
    );
  } catch {
    return [];
  }
}

function readStoredActiveProfileId(): string | null {
  const raw = readStoredValue(ACTIVE_PROFILE_STORAGE_KEY);
  return raw && raw.length > 0 ? raw : null;
}

function readStoredSafePause(): SafePauseSnapshot | null {
  const raw = readStoredValue(SAFE_PAUSE_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as SafePauseSnapshot).pausedAt === 'string' &&
      isStringArray((parsed as SafePauseSnapshot).previouslyEnabledModIds)
    ) {
      return parsed as SafePauseSnapshot;
    }
    return null;
  } catch {
    return null;
  }
}

let stateSnapshot: ModProfilesState = {
  profiles: readStoredProfiles(),
  activeProfileId: readStoredActiveProfileId(),
  safePause: readStoredSafePause(),
};

const listeners = new Set<() => void>();

function notify(): void {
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

function getSnapshot(): ModProfilesState {
  return stateSnapshot;
}

function persistState(next: ModProfilesState): void {
  stateSnapshot = next;
  writeStoredValue(PROFILES_STORAGE_KEY, JSON.stringify(next.profiles));
  writeStoredValue(ACTIVE_PROFILE_STORAGE_KEY, next.activeProfileId ?? '');
  writeStoredValue(
    SAFE_PAUSE_STORAGE_KEY,
    next.safePause ? JSON.stringify(next.safePause) : ''
  );
  notify();
}

export function getProfilesSnapshot(): ModProfilesState {
  return stateSnapshot;
}

export function createModProfile(
  name: string,
  enabledModIds: string[]
): ModProfile {
  const trimmed = name.trim() || 'Profile';
  const uniqueIds = Array.from(new Set(enabledModIds)).sort();
  const profile: ModProfile = {
    id: `profile-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmed,
    enabledModIds: uniqueIds,
    updatedAt: new Date().toISOString(),
  };
  persistState({
    ...stateSnapshot,
    profiles: [...stateSnapshot.profiles, profile],
    activeProfileId: profile.id,
  });
  return profile;
}

export function updateModProfile(id: string, enabledModIds: string[]): void {
  const uniqueIds = Array.from(new Set(enabledModIds)).sort();
  persistState({
    ...stateSnapshot,
    profiles: stateSnapshot.profiles.map((p) =>
      p.id === id
        ? { ...p, enabledModIds: uniqueIds, updatedAt: new Date().toISOString() }
        : p
    ),
    activeProfileId: id,
  });
}

export function renameModProfile(id: string, nextName: string): void {
  const trimmed = nextName.trim();
  if (!trimmed) {
    return;
  }
  persistState({
    ...stateSnapshot,
    profiles: stateSnapshot.profiles.map((p) =>
      p.id === id ? { ...p, name: trimmed } : p
    ),
  });
}

export function deleteModProfile(id: string): void {
  persistState({
    ...stateSnapshot,
    profiles: stateSnapshot.profiles.filter((p) => p.id !== id),
    activeProfileId:
      stateSnapshot.activeProfileId === id ? null : stateSnapshot.activeProfileId,
  });
}

export function setActiveProfileId(id: string | null): void {
  persistState({
    ...stateSnapshot,
    activeProfileId: id,
  });
}

export function setSafePauseSnapshot(snapshot: SafePauseSnapshot | null): void {
  persistState({
    ...stateSnapshot,
    safePause: snapshot,
  });
}

export function replaceAllModProfiles(
  profiles: ModProfile[],
  activeProfileId: string | null = null
): void {
  persistState({
    ...stateSnapshot,
    profiles,
    activeProfileId,
  });
}

export function collectRunningModIds(
  installedMods: Record<string, InstalledModEntry>
): string[] {
  return Object.entries(installedMods)
    .filter(([, mod]) => modIsRunning(mod.config))
    .map(([modId]) => modId)
    .sort();
}

export interface ProfileApplyResult {
  enabledCount: number;
  disabledCount: number;
  unchangedCount: number;
}

export async function applyEnabledModSet(
  targetEnabledIds: ReadonlySet<string>,
  installedMods: Record<string, InstalledModEntry>,
  enableMod: (args: { modId: string; enable: boolean }) => Promise<unknown>
): Promise<ProfileApplyResult> {
  const tasks: Promise<unknown>[] = [];
  let enabledCount = 0;
  let disabledCount = 0;
  let unchangedCount = 0;

  for (const [modId, mod] of Object.entries(installedMods)) {
    if (!mod.config || mod.config.nuked) {
      unchangedCount++;
      continue;
    }
    const currentlyRunning = modIsRunning(mod.config);
    const shouldRun = targetEnabledIds.has(modId);
    if (currentlyRunning === shouldRun) {
      unchangedCount++;
      continue;
    }
    if (shouldRun) {
      enabledCount++;
    } else {
      disabledCount++;
    }
    tasks.push(enableMod({ modId, enable: shouldRun }));
  }

  await Promise.all(tasks);
  return { enabledCount, disabledCount, unchangedCount };
}

export function useModProfiles() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const createProfile = useCallback(
    (name: string, enabledModIds: string[]) =>
      createModProfile(name, enabledModIds),
    []
  );

  const updateProfile = useCallback(
    (id: string, enabledModIds: string[]) => updateModProfile(id, enabledModIds),
    []
  );

  const renameProfile = useCallback(
    (id: string, nextName: string) => renameModProfile(id, nextName),
    []
  );

  const removeProfile = useCallback((id: string) => deleteModProfile(id), []);

  const selectActiveProfile = useCallback(
    (id: string | null) => setActiveProfileId(id),
    []
  );

  const setSafePause = useCallback(
    (snapshot: SafePauseSnapshot | null) => setSafePauseSnapshot(snapshot),
    []
  );

  return {
    profiles: state.profiles,
    activeProfileId: state.activeProfileId,
    safePause: state.safePause,
    createProfile,
    updateProfile,
    renameProfile,
    removeProfile,
    selectActiveProfile,
    setSafePause,
  };
}
