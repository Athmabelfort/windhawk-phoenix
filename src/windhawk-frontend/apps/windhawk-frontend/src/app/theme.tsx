import { ConfigProvider } from 'antd';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

// Imported off the module rather than the utils barrel: readStoredTheme runs
// before React mounts, and the barrel would pull the rest of utils in with it.
import { readStoredValue, writeStoredValue } from '@app/utils/storage';
import type { AppTheme } from '@windhawk/webview-ipc-contract';
import {
  ANTD_MODAL_CONFIG,
  antdTheme,
  DEFAULT_APPEARANCE_CONFIG,
  installThemeVariables,
  type ThemeAppearanceConfig,
} from './antdTheme';
import { syncNativeWindowAppearance } from './tauriApi';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_DARK_PRESET,
  DEFAULT_UI_DENSITY,
  isDarkThemePresetId,
  isUiDensity,
  normalizeHexColor,
  parseThemePayload,
  resolveActivePreset,
  serializeThemePayload,
  THEME_PRESETS,
  type DarkThemePresetId,
  type PortableThemePayload,
  type ThemePreset,
  type ThemePresetId,
  type UiDensity,
} from './themePresets';

export type { AppTheme };
export type ResolvedTheme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'windhawk-theme';
const DARK_PRESET_STORAGE_KEY = 'windhawk-theme-dark-preset';
const ACCENT_STORAGE_KEY = 'windhawk-accent-color';
const SUBTLE_EFFECTS_STORAGE_KEY = 'windhawk-subtle-effects';
const DENSITY_STORAGE_KEY = 'windhawk-ui-density';

declare const WEBPACK_IS_TAURI: boolean;
declare const WEBPACK_IS_VSCODE: boolean;

const DEFAULT_THEME: AppTheme = WEBPACK_IS_VSCODE ? 'auto' : 'dark';

declare global {
  interface Window {
    __WH_INITIAL_THEME__?: string;
  }
}

function isAppTheme(value: unknown): value is AppTheme {
  return value === 'dark' || value === 'light' || value === 'auto';
}

function mediaPrefersDark(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function hostPrefersDark(): boolean {
  if (WEBPACK_IS_VSCODE) {
    const classes = document.body.classList;
    if (
      classes.contains('vscode-light') ||
      classes.contains('vscode-high-contrast-light')
    ) {
      return false;
    }
    if (
      classes.contains('vscode-dark') ||
      classes.contains('vscode-high-contrast')
    ) {
      return true;
    }
  }
  return mediaPrefersDark();
}

function subscribeToHostThemeChanges(onChange: () => void): () => void {
  if (WEBPACK_IS_VSCODE) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
}

export function resolveTheme(theme: AppTheme): ResolvedTheme {
  if (theme === 'auto') {
    return hostPrefersDark() ? 'dark' : 'light';
  }
  return theme;
}

export function readStoredTheme(): AppTheme {
  if (WEBPACK_IS_TAURI) {
    const injected = window.__WH_INITIAL_THEME__;
    return isAppTheme(injected) ? injected : DEFAULT_THEME;
  }
  const stored = readStoredValue(THEME_STORAGE_KEY);
  return isAppTheme(stored) ? stored : DEFAULT_THEME;
}

export function readStoredAppearance(): ThemeAppearanceConfig {
  const storedPreset = readStoredValue(DARK_PRESET_STORAGE_KEY);
  const darkPreset: DarkThemePresetId = isDarkThemePresetId(storedPreset)
    ? storedPreset
    : DEFAULT_DARK_PRESET;

  const storedAccent = readStoredValue(ACCENT_STORAGE_KEY);
  const accentColor = normalizeHexColor(storedAccent, DEFAULT_ACCENT_COLOR);

  const storedEffects = readStoredValue(SUBTLE_EFFECTS_STORAGE_KEY);
  const subtleEffects =
    storedEffects === null
      ? DEFAULT_APPEARANCE_CONFIG.subtleEffects
      : storedEffects !== 'false';

  const storedDensity = readStoredValue(DENSITY_STORAGE_KEY);
  const density: UiDensity = isUiDensity(storedDensity)
    ? storedDensity
    : DEFAULT_UI_DENSITY;

  return { darkPreset, accentColor, subtleEffects, density };
}

export function applyThemeToDocument(
  theme: AppTheme,
  appearance: ThemeAppearanceConfig = readStoredAppearance()
) {
  installThemeVariables(appearance);
  const resolved = resolveTheme(theme);
  const activePreset = resolveActivePreset(resolved, appearance.darkPreset);

  if (document.body.dataset['theme'] !== resolved) {
    document.body.dataset['theme'] = resolved;
  }
  if (document.body.dataset['preset'] !== activePreset.id) {
    document.body.dataset['preset'] = activePreset.id;
  }
  const effectsValue = appearance.subtleEffects ? 'on' : 'off';
  if (document.body.dataset['surfaceEffects'] !== effectsValue) {
    document.body.dataset['surfaceEffects'] = effectsValue;
  }
  if (document.body.dataset['density'] !== appearance.density) {
    document.body.dataset['density'] = appearance.density;
  }
}

const PRESET_DEFAULT_ACCENTS = new Set(
  Object.values(THEME_PRESETS).map((p) => p.defaultAccent.toLowerCase())
);

type ThemeContextValue = {
  theme: AppTheme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: AppTheme) => void;
  darkPreset: DarkThemePresetId;
  activePreset: ThemePreset;
  accentColor: string;
  subtleEffects: boolean;
  density: UiDensity;
  setPreset: (presetId: ThemePresetId) => void;
  setDarkPreset: (presetId: DarkThemePresetId) => void;
  setAccentColor: (hex: string) => void;
  setSubtleEffects: (enabled: boolean) => void;
  setDensity: (density: UiDensity) => void;
  exportThemeJson: () => string;
  importThemeJson: (raw: string) => PortableThemePayload | null;
  applyThemePayload: (payload: PortableThemePayload) => void;
  resetAppearance: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  resolvedTheme: 'dark',
  setTheme: () => undefined,
  darkPreset: DEFAULT_DARK_PRESET,
  activePreset: THEME_PRESETS[DEFAULT_DARK_PRESET],
  accentColor: DEFAULT_ACCENT_COLOR,
  subtleEffects: true,
  density: DEFAULT_UI_DENSITY,
  setPreset: () => undefined,
  setDarkPreset: () => undefined,
  setAccentColor: () => undefined,
  setSubtleEffects: () => undefined,
  setDensity: () => undefined,
  exportThemeJson: () => '',
  importThemeJson: () => null,
  applyThemePayload: () => undefined,
  resetAppearance: () => undefined,
});

type ThemeProviderProps = React.PropsWithChildren<{
  backendTheme?: AppTheme;
  onPersistTheme?: (theme: AppTheme) => void;
}>;

export function ThemeProvider({
  backendTheme,
  onPersistTheme,
  children,
}: ThemeProviderProps) {
  const controlled = onPersistTheme !== undefined;
  const [localTheme, setLocalTheme] = useState<AppTheme>(readStoredTheme);
  const theme = controlled ? backendTheme ?? DEFAULT_THEME : localTheme;

  const [appearance, setAppearance] = useState<ThemeAppearanceConfig>(
    readStoredAppearance
  );

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(theme)
  );

  const activePreset = useMemo(
    () => resolveActivePreset(resolvedTheme, appearance.darkPreset),
    [resolvedTheme, appearance.darkPreset]
  );

  useEffect(() => {
    const apply = () => {
      applyThemeToDocument(theme, appearance);
      setResolvedTheme(resolveTheme(theme));
    };
    apply();
    if (theme !== 'auto') {
      return;
    }
    return subscribeToHostThemeChanges(apply);
  }, [theme, appearance]);

  useEffect(() => {
    if (!WEBPACK_IS_TAURI) {
      return;
    }
    syncNativeWindowAppearance({
      background: activePreset.surface.pageBg,
      frameActive: activePreset.surface.frameActive,
      frameInactive: activePreset.surface.frameInactive,
      dark: resolvedTheme === 'dark',
    });
  }, [activePreset, resolvedTheme]);

  const setTheme = useCallback(
    (next: AppTheme) => {
      if (onPersistTheme) {
        onPersistTheme(next);
        return;
      }
      writeStoredValue(THEME_STORAGE_KEY, next);
      applyThemeToDocument(next, appearance);
      setResolvedTheme(resolveTheme(next));
      setLocalTheme(next);
    },
    [onPersistTheme, appearance]
  );

  const setDarkPreset = useCallback((presetId: DarkThemePresetId) => {
    writeStoredValue(DARK_PRESET_STORAGE_KEY, presetId);
    setAppearance((prev) => ({ ...prev, darkPreset: presetId }));
  }, []);

  const setPreset = useCallback(
    (presetId: ThemePresetId) => {
      const targetPreset = THEME_PRESETS[presetId];
      if (!targetPreset) {
        return;
      }
      if (targetPreset.kind === 'dark') {
        writeStoredValue(DARK_PRESET_STORAGE_KEY, presetId);
        setAppearance((prev) => {
          const nextAccent = PRESET_DEFAULT_ACCENTS.has(
            prev.accentColor.toLowerCase()
          )
            ? targetPreset.defaultAccent
            : prev.accentColor;
          if (nextAccent !== prev.accentColor) {
            writeStoredValue(ACCENT_STORAGE_KEY, nextAccent);
          }
          return {
            ...prev,
            darkPreset: presetId as DarkThemePresetId,
            accentColor: nextAccent,
          };
        });
        setTheme('dark');
      } else {
        setTheme('light');
      }
    },
    [setTheme]
  );

  const setAccentColor = useCallback((hex: string) => {
    const normalized = normalizeHexColor(hex);
    writeStoredValue(ACCENT_STORAGE_KEY, normalized);
    setAppearance((prev) => ({ ...prev, accentColor: normalized }));
  }, []);

  const setSubtleEffects = useCallback((enabled: boolean) => {
    writeStoredValue(SUBTLE_EFFECTS_STORAGE_KEY, enabled ? 'true' : 'false');
    setAppearance((prev) => ({ ...prev, subtleEffects: enabled }));
  }, []);

  const setDensity = useCallback((density: UiDensity) => {
    writeStoredValue(DENSITY_STORAGE_KEY, density);
    setAppearance((prev) => ({ ...prev, density }));
  }, []);

  const applyThemePayload = useCallback(
    (payload: PortableThemePayload) => {
      writeStoredValue(DARK_PRESET_STORAGE_KEY, payload.darkPreset);
      writeStoredValue(ACCENT_STORAGE_KEY, payload.accentColor);
      writeStoredValue(
        SUBTLE_EFFECTS_STORAGE_KEY,
        payload.subtleEffects ? 'true' : 'false'
      );
      writeStoredValue(DENSITY_STORAGE_KEY, payload.density);
      setAppearance({
        darkPreset: payload.darkPreset,
        accentColor: payload.accentColor,
        subtleEffects: payload.subtleEffects,
        density: payload.density,
      });
      setTheme(payload.mode);
    },
    [setTheme]
  );

  const exportThemeJson = useCallback(() => {
    return serializeThemePayload({
      schema: 'windhawk-phoenix-theme-v1',
      mode: theme,
      darkPreset: appearance.darkPreset,
      accentColor: appearance.accentColor,
      subtleEffects: appearance.subtleEffects,
      density: appearance.density,
    });
  }, [theme, appearance]);

  const importThemeJson = useCallback(
    (raw: string): PortableThemePayload | null => {
      const parsed = parseThemePayload(raw);
      if (!parsed) {
        return null;
      }
      applyThemePayload(parsed);
      return parsed;
    },
    [applyThemePayload]
  );

  const resetAppearance = useCallback(() => {
    writeStoredValue(DARK_PRESET_STORAGE_KEY, DEFAULT_DARK_PRESET);
    writeStoredValue(ACCENT_STORAGE_KEY, DEFAULT_ACCENT_COLOR);
    writeStoredValue(SUBTLE_EFFECTS_STORAGE_KEY, 'true');
    writeStoredValue(DENSITY_STORAGE_KEY, DEFAULT_UI_DENSITY);
    setAppearance(DEFAULT_APPEARANCE_CONFIG);
    setTheme(DEFAULT_THEME);
  }, [setTheme]);

  const antdConfig = useMemo(
    () => antdTheme(resolvedTheme, appearance),
    [resolvedTheme, appearance]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      darkPreset: appearance.darkPreset,
      activePreset,
      accentColor: appearance.accentColor,
      subtleEffects: appearance.subtleEffects,
      density: appearance.density,
      setPreset,
      setDarkPreset,
      setAccentColor,
      setSubtleEffects,
      setDensity,
      exportThemeJson,
      importThemeJson,
      applyThemePayload,
      resetAppearance,
    }),
    [
      theme,
      resolvedTheme,
      setTheme,
      appearance.darkPreset,
      activePreset,
      appearance.accentColor,
      appearance.subtleEffects,
      appearance.density,
      setPreset,
      setDarkPreset,
      setAccentColor,
      setSubtleEffects,
      setDensity,
      exportThemeJson,
      importThemeJson,
      applyThemePayload,
      resetAppearance,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider theme={antdConfig} modal={ANTD_MODAL_CONFIG}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
