import { useEffect, useSyncExternalStore } from 'react';

export const PHOENIX_REPO_OWNER = 'Athmabelfort';
export const PHOENIX_REPO_NAME = 'windhawk-phoenix';
export const PHOENIX_REPO_URL = `https://github.com/${PHOENIX_REPO_OWNER}/${PHOENIX_REPO_NAME}`;
export const PHOENIX_RELEASES_API_URL = `https://api.github.com/repos/${PHOENIX_REPO_OWNER}/${PHOENIX_REPO_NAME}/releases/latest`;
export const PHOENIX_INSTALLER_ASSET_NAME = 'windhawk-phoenix-setup.exe';

export const PHOENIX_CURRENT_VERSION =
  process.env['REACT_APP_PHOENIX_VERSION'] || '2.0.0-phoenix.1';

const CACHE_KEY = 'whui-phoenix-update-cache-v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GitHubLatestRelease {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  published_at?: string;
  draft?: boolean;
  assets?: GitHubReleaseAsset[];
}

export interface PhoenixUpdateState {
  currentVersion: string;
  latestVersion: string | null;
  releaseName: string | null;
  releaseNotes: string | null;
  releaseUrl: string | null;
  publishedAt: string | null;
  installerDownloadUrl: string | null;
  hasInstallerAsset: boolean;
  updateAvailable: boolean;
  checking: boolean;
  checkedAt: number | null;
  error: string | null;
}

interface CachedReleaseInfo {
  latestVersion: string | null;
  releaseName: string | null;
  releaseNotes: string | null;
  releaseUrl: string | null;
  publishedAt: string | null;
  installerDownloadUrl: string | null;
  hasInstallerAsset: boolean;
  checkedAt: number;
}

export function normalizePhoenixVersion(raw: string): string {
  return raw.trim().replace(/^v/i, '');
}

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  phoenixBuild: number | null;
  prerelease: string;
}

function parsePhoenixVersion(raw: string): ParsedVersion | null {
  const clean = normalizePhoenixVersion(raw);
  const match = clean.match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-(.+))?$/);
  if (!match) {
    return null;
  }

  const major = Number.parseInt(match[1] ?? '0', 10);
  const minor = Number.parseInt(match[2] ?? '0', 10);
  const patch = Number.parseInt(match[3] ?? '0', 10);
  const prerelease = (match[4] ?? '').trim();

  const phoenixMatch = prerelease.match(/^phoenix\.(\d+)$/i);
  const phoenixBuild = phoenixMatch
    ? Number.parseInt(phoenixMatch[1], 10)
    : null;

  return { major, minor, patch, phoenixBuild, prerelease };
}

/**
 * Compares two Windhawk Phoenix versions (e.g. `v2.0.0-phoenix.2` vs `2.0.0-phoenix.1`).
 * Returns > 0 if `candidate` is newer than `current`, 0 if equal, < 0 if older.
 */
export function comparePhoenixVersions(
  candidate: string,
  current: string
): number {
  const a = parsePhoenixVersion(candidate);
  const b = parsePhoenixVersion(current);
  if (!a || !b) {
    return 0;
  }

  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;

  if (a.phoenixBuild !== null && b.phoenixBuild !== null) {
    return a.phoenixBuild - b.phoenixBuild;
  }

  // A release without any prerelease suffix beats a prerelease on the same X.Y.Z,
  // unless both carry phoenix tags (handled above).
  if (!a.prerelease && b.prerelease) return 1;
  if (a.prerelease && !b.prerelease) return -1;

  return a.prerelease.localeCompare(b.prerelease, undefined, { numeric: true });
}

function readCache(): CachedReleaseInfo | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedReleaseInfo>;
    if (typeof parsed.checkedAt !== 'number') return null;
    return {
      latestVersion:
        typeof parsed.latestVersion === 'string' ? parsed.latestVersion : null,
      releaseName:
        typeof parsed.releaseName === 'string' ? parsed.releaseName : null,
      releaseNotes:
        typeof parsed.releaseNotes === 'string' ? parsed.releaseNotes : null,
      releaseUrl:
        typeof parsed.releaseUrl === 'string' ? parsed.releaseUrl : null,
      publishedAt:
        typeof parsed.publishedAt === 'string' ? parsed.publishedAt : null,
      installerDownloadUrl:
        typeof parsed.installerDownloadUrl === 'string'
          ? parsed.installerDownloadUrl
          : null,
      hasInstallerAsset: Boolean(parsed.hasInstallerAsset),
      checkedAt: parsed.checkedAt,
    };
  } catch {
    return null;
  }
}

function writeCache(info: CachedReleaseInfo) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(info));
  } catch {
    // Ignore storage quota / private mode failures.
  }
}

function buildStateFromCache(
  cached: CachedReleaseInfo | null,
  overrides: Partial<PhoenixUpdateState> = {}
): PhoenixUpdateState {
  const currentVersion = normalizePhoenixVersion(PHOENIX_CURRENT_VERSION);
  const latestVersion = cached?.latestVersion ?? null;
  const updateAvailable = Boolean(
    latestVersion && comparePhoenixVersions(latestVersion, currentVersion) > 0
  );

  return {
    currentVersion,
    latestVersion,
    releaseName: cached?.releaseName ?? null,
    releaseNotes: cached?.releaseNotes ?? null,
    releaseUrl: cached?.releaseUrl ?? null,
    publishedAt: cached?.publishedAt ?? null,
    installerDownloadUrl: cached?.installerDownloadUrl ?? null,
    hasInstallerAsset: cached?.hasInstallerAsset ?? false,
    updateAvailable,
    checking: false,
    checkedAt: cached?.checkedAt ?? null,
    error: null,
    ...overrides,
  };
}

let state: PhoenixUpdateState = buildStateFromCache(readCache());
let inFlightPromise: Promise<void> | null = null;
let autoCheckStarted = false;
const listeners = new Set<() => void>();

function emit(next: PhoenixUpdateState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export async function checkForPhoenixUpdates(force = false): Promise<void> {
  if (inFlightPromise) {
    return inFlightPromise;
  }

  const cached = readCache();
  const now = Date.now();
  if (!force && cached && now - cached.checkedAt < CACHE_TTL_MS) {
    emit(buildStateFromCache(cached));
    return;
  }

  emit({ ...state, checking: true, error: null });

  inFlightPromise = (async () => {
    try {
      const response = await fetch(PHOENIX_RELEASES_API_URL, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });

      if (response.status === 404) {
        // No GitHub Release published yet — treat cleanly as up to date.
        const emptyInfo: CachedReleaseInfo = {
          latestVersion: null,
          releaseName: null,
          releaseNotes: null,
          releaseUrl: `${PHOENIX_REPO_URL}/releases`,
          publishedAt: null,
          installerDownloadUrl: null,
          hasInstallerAsset: false,
          checkedAt: Date.now(),
        };
        writeCache(emptyInfo);
        emit(buildStateFromCache(emptyInfo));
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const release = (await response.json()) as GitHubLatestRelease;
      const latestVersion = release.tag_name
        ? normalizePhoenixVersion(release.tag_name)
        : null;
      const installerAsset = (release.assets ?? []).find(
        (asset) =>
          asset.name?.toLowerCase() ===
          PHOENIX_INSTALLER_ASSET_NAME.toLowerCase()
      );

      const info: CachedReleaseInfo = {
        latestVersion,
        releaseName: release.name?.trim() || release.tag_name || null,
        releaseNotes: release.body?.trim() || null,
        releaseUrl: release.html_url || `${PHOENIX_REPO_URL}/releases`,
        publishedAt: release.published_at || null,
        installerDownloadUrl: installerAsset?.browser_download_url || null,
        hasInstallerAsset: Boolean(installerAsset?.browser_download_url),
        checkedAt: Date.now(),
      };

      writeCache(info);
      emit(buildStateFromCache(info));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach GitHub Releases';
      emit({
        ...state,
        checking: false,
        error: force ? message : null,
      });
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PhoenixUpdateState {
  return state;
}

export function usePhoenixUpdate() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!autoCheckStarted) {
      autoCheckStarted = true;
      void checkForPhoenixUpdates(false);
    }
  }, []);

  return {
    ...snapshot,
    checkNow: () => checkForPhoenixUpdates(true),
  };
}
