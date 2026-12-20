// Visual theme presets and customizable appearance definitions for Windhawk Phoenix.
// Keeps Obsidian Minimal as the refined, minimalist modern-dark default while
// providing signature Phoenix Ember, Midnight Glass, Nord Frost, AMOLED Black,
// Classic Dark, and Slate Light presets, UI density, accent swatches, and
// portable JSON theme import/export.

export type DarkThemePresetId =
  | 'obsidian'
  | 'phoenix-ember'
  | 'midnight'
  | 'nord'
  | 'amoled'
  | 'classic-dark';
export type LightThemePresetId = 'slate-light';
export type ThemePresetId = DarkThemePresetId | LightThemePresetId;
export type UiDensity = 'comfortable' | 'compact';

export interface AccentColorPreset {
  id: string;
  hex: string;
  labelKey: string;
  defaultLabel: string;
}

export interface ThemePresetSurface {
  pageBg: string;
  cardBg: string;
  cardBgGlass: string;
  cardBgHover: string;
  elevatedBg: string;
  headerBg: string;
  border: string;
  borderStrong: string;
  borderHover: string;
  borderFaint: string;
  divider: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  logoColor: string;
  logoColorHover: string;
  floatBg: string;
  chipBg: string;
  inlineCodeBg: string;
  hoverBg: string;
  trackBg: string;
  skeletonBase: string;
  editorFg: string;
  sidebarFallback: string;
  cardShadow: string;
  cardShadowHover: string;
  stuckShadow: string;
  surfaceBlur: string;
  // Native Windows DWM title bar / border sync targets for Tauri shell.
  frameActive: string;
  frameInactive: string;
}

export interface ThemePreset {
  id: ThemePresetId;
  kind: 'dark' | 'light';
  labelKey: string;
  defaultLabel: string;
  descriptionKey: string;
  defaultDescription: string;
  defaultAccent: string;
  preview: {
    bg: string;
    card: string;
    border: string;
    text: string;
    accent: string;
  };
  surface: ThemePresetSurface;
}

export const DEFAULT_DARK_PRESET: DarkThemePresetId = 'obsidian';
export const DEFAULT_LIGHT_PRESET: LightThemePresetId = 'slate-light';
export const DEFAULT_ACCENT_COLOR = '#6366f1';
export const DEFAULT_UI_DENSITY: UiDensity = 'comfortable';

export const ACCENT_COLOR_PRESETS: readonly AccentColorPreset[] = [
  {
    id: 'indigo',
    hex: '#6366f1',
    labelKey: 'settings.appearance.accents.indigo',
    defaultLabel: 'Indigo',
  },
  {
    id: 'ember',
    hex: '#f97316',
    labelKey: 'settings.appearance.accents.ember',
    defaultLabel: 'Phoenix Ember',
  },
  {
    id: 'blue',
    hex: '#3b82f6',
    labelKey: 'settings.appearance.accents.blue',
    defaultLabel: 'Sky Blue',
  },
  {
    id: 'cyan',
    hex: '#06b6d4',
    labelKey: 'settings.appearance.accents.cyan',
    defaultLabel: 'Cyan',
  },
  {
    id: 'emerald',
    hex: '#10b981',
    labelKey: 'settings.appearance.accents.emerald',
    defaultLabel: 'Emerald',
  },
  {
    id: 'violet',
    hex: '#8b5cf6',
    labelKey: 'settings.appearance.accents.violet',
    defaultLabel: 'Violet',
  },
  {
    id: 'amber',
    hex: '#f59e0b',
    labelKey: 'settings.appearance.accents.amber',
    defaultLabel: 'Amber',
  },
  {
    id: 'rose',
    hex: '#f43f5e',
    labelKey: 'settings.appearance.accents.rose',
    defaultLabel: 'Rose',
  },
] as const;

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  obsidian: {
    id: 'obsidian',
    kind: 'dark',
    labelKey: 'settings.appearance.presets.obsidian.title',
    defaultLabel: 'Obsidian Minimal',
    descriptionKey: 'settings.appearance.presets.obsidian.description',
    defaultDescription: 'Refined modern dark with soft elevation and calm contrast.',
    defaultAccent: '#6366f1',
    preview: {
      bg: '#0f1115',
      card: '#161920',
      border: '#262b36',
      text: '#e6e9ef',
      accent: '#6366f1',
    },
    surface: {
      pageBg: '#0f1115',
      cardBg: '#161920',
      cardBgGlass: 'rgba(22, 25, 32, 0.82)',
      cardBgHover: '#1a1e27',
      elevatedBg: '#1c202a',
      headerBg: 'rgba(15, 17, 21, 0.78)',
      border: 'rgba(255, 255, 255, 0.08)',
      borderStrong: 'rgba(255, 255, 255, 0.14)',
      borderHover: 'rgba(255, 255, 255, 0.18)',
      borderFaint: 'rgba(255, 255, 255, 0.12)',
      divider: 'rgba(255, 255, 255, 0.08)',
      text: '#e6e9ef',
      textSecondary: '#9aa3b2',
      textMuted: '#6f7887',
      logoColor: '#f3f5f9',
      logoColorHover: '#ffffff',
      floatBg: '#222733',
      chipBg: 'rgba(255, 255, 255, 0.08)',
      inlineCodeBg: 'rgba(255, 255, 255, 0.07)',
      hoverBg: 'rgba(255, 255, 255, 0.07)',
      trackBg: 'rgba(255, 255, 255, 0.08)',
      skeletonBase: 'rgba(255, 255, 255, 0.07)',
      editorFg: '#d8dee9',
      sidebarFallback: '#13161c',
      cardShadow: '0 2px 8px rgba(0, 0, 0, 0.22)',
      cardShadowHover: '0 8px 24px rgba(0, 0, 0, 0.36)',
      stuckShadow: '0 4px 16px rgba(0, 0, 0, 0.35)',
      surfaceBlur: '10px',
      frameActive: '#161920',
      frameInactive: '#0f1115',
    },
  },
  'phoenix-ember': {
    id: 'phoenix-ember',
    kind: 'dark',
    labelKey: 'settings.appearance.presets.phoenixEmber.title',
    defaultLabel: 'Phoenix Ember',
    descriptionKey: 'settings.appearance.presets.phoenixEmber.description',
    defaultDescription: 'Warm carbon minimalism with subtle ember glow and crisp contrast.',
    defaultAccent: '#f97316',
    preview: {
      bg: '#121011',
      card: '#1a1718',
      border: '#33292a',
      text: '#f2ece9',
      accent: '#f97316',
    },
    surface: {
      pageBg: '#121011',
      cardBg: '#1a1718',
      cardBgGlass: 'rgba(26, 23, 24, 0.82)',
      cardBgHover: '#211d1f',
      elevatedBg: '#231e20',
      headerBg: 'rgba(18, 16, 17, 0.8)',
      border: 'rgba(251, 146, 60, 0.12)',
      borderStrong: 'rgba(251, 146, 60, 0.22)',
      borderHover: 'rgba(251, 146, 60, 0.32)',
      borderFaint: 'rgba(255, 237, 213, 0.14)',
      divider: 'rgba(255, 237, 213, 0.09)',
      text: '#f2ece9',
      textSecondary: '#b2a6a0',
      textMuted: '#827670',
      logoColor: '#fff7ed',
      logoColorHover: '#ffffff',
      floatBg: '#2a2426',
      chipBg: 'rgba(251, 146, 60, 0.11)',
      inlineCodeBg: 'rgba(255, 237, 213, 0.08)',
      hoverBg: 'rgba(251, 146, 60, 0.1)',
      trackBg: 'rgba(255, 237, 213, 0.09)',
      skeletonBase: 'rgba(255, 237, 213, 0.07)',
      editorFg: '#ede5e0',
      sidebarFallback: '#161314',
      cardShadow: '0 2px 10px rgba(0, 0, 0, 0.28)',
      cardShadowHover: '0 8px 26px rgba(20, 8, 4, 0.45)',
      stuckShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
      surfaceBlur: '12px',
      frameActive: '#1a1718',
      frameInactive: '#121011',
    },
  },
  midnight: {
    id: 'midnight',
    kind: 'dark',
    labelKey: 'settings.appearance.presets.midnight.title',
    defaultLabel: 'Midnight Glass',
    descriptionKey: 'settings.appearance.presets.midnight.description',
    defaultDescription: 'Deep slate tones with subtle translucent cards and cool depth.',
    defaultAccent: '#3b82f6',
    preview: {
      bg: '#0b0f19',
      card: '#131a29',
      border: '#24314a',
      text: '#e8eef9',
      accent: '#3b82f6',
    },
    surface: {
      pageBg: '#0b0f19',
      cardBg: '#121928',
      cardBgGlass: 'rgba(18, 25, 40, 0.72)',
      cardBgHover: '#172033',
      elevatedBg: '#182236',
      headerBg: 'rgba(11, 15, 25, 0.72)',
      border: 'rgba(148, 163, 184, 0.13)',
      borderStrong: 'rgba(148, 163, 184, 0.22)',
      borderHover: 'rgba(148, 163, 184, 0.28)',
      borderFaint: 'rgba(148, 163, 184, 0.16)',
      divider: 'rgba(148, 163, 184, 0.12)',
      text: '#e8eef9',
      textSecondary: '#94a3b8',
      textMuted: '#64748b',
      logoColor: '#f1f5f9',
      logoColorHover: '#ffffff',
      floatBg: '#1e293b',
      chipBg: 'rgba(148, 163, 184, 0.14)',
      inlineCodeBg: 'rgba(148, 163, 184, 0.12)',
      hoverBg: 'rgba(148, 163, 184, 0.12)',
      trackBg: 'rgba(148, 163, 184, 0.12)',
      skeletonBase: 'rgba(148, 163, 184, 0.1)',
      editorFg: '#dbe5f4',
      sidebarFallback: '#0f1524',
      cardShadow: '0 4px 14px rgba(2, 6, 23, 0.35)',
      cardShadowHover: '0 10px 28px rgba(2, 6, 23, 0.5)',
      stuckShadow: '0 4px 18px rgba(2, 6, 23, 0.45)',
      surfaceBlur: '14px',
      frameActive: '#121928',
      frameInactive: '#0b0f19',
    },
  },
  nord: {
    id: 'nord',
    kind: 'dark',
    labelKey: 'settings.appearance.presets.nord.title',
    defaultLabel: 'Nord Frost',
    descriptionKey: 'settings.appearance.presets.nord.description',
    defaultDescription: 'Calm arctic blue-gray palette inspired by Polar Night and Frost.',
    defaultAccent: '#06b6d4',
    preview: {
      bg: '#242933',
      card: '#2e3440',
      border: '#434c5e',
      text: '#eceff4',
      accent: '#88c0d0',
    },
    surface: {
      pageBg: '#242933',
      cardBg: '#2e3440',
      cardBgGlass: 'rgba(46, 52, 64, 0.84)',
      cardBgHover: '#353c4a',
      elevatedBg: '#3b4252',
      headerBg: 'rgba(36, 41, 51, 0.82)',
      border: 'rgba(216, 222, 233, 0.11)',
      borderStrong: 'rgba(216, 222, 233, 0.19)',
      borderHover: 'rgba(136, 192, 208, 0.36)',
      borderFaint: 'rgba(216, 222, 233, 0.14)',
      divider: 'rgba(216, 222, 233, 0.1)',
      text: '#eceff4',
      textSecondary: '#c0cad9',
      textMuted: '#8893a6',
      logoColor: '#eceff4',
      logoColorHover: '#ffffff',
      floatBg: '#434c5e',
      chipBg: 'rgba(216, 222, 233, 0.1)',
      inlineCodeBg: 'rgba(216, 222, 233, 0.09)',
      hoverBg: 'rgba(216, 222, 233, 0.09)',
      trackBg: 'rgba(216, 222, 233, 0.1)',
      skeletonBase: 'rgba(216, 222, 233, 0.08)',
      editorFg: '#d8dee9',
      sidebarFallback: '#282e39',
      cardShadow: '0 2px 8px rgba(15, 19, 26, 0.25)',
      cardShadowHover: '0 8px 22px rgba(15, 19, 26, 0.38)',
      stuckShadow: '0 4px 14px rgba(15, 19, 26, 0.35)',
      surfaceBlur: '10px',
      frameActive: '#2e3440',
      frameInactive: '#242933',
    },
  },
  amoled: {
    id: 'amoled',
    kind: 'dark',
    labelKey: 'settings.appearance.presets.amoled.title',
    defaultLabel: 'AMOLED Black',
    descriptionKey: 'settings.appearance.presets.amoled.description',
    defaultDescription: 'True pitch-black canvas with razor-sharp hairline surfaces for OLED.',
    defaultAccent: '#8b5cf6',
    preview: {
      bg: '#000000',
      card: '#0c0e12',
      border: '#20242d',
      text: '#f5f7fa',
      accent: '#8b5cf6',
    },
    surface: {
      pageBg: '#000000',
      cardBg: '#0b0d11',
      cardBgGlass: 'rgba(11, 13, 17, 0.88)',
      cardBgHover: '#11141a',
      elevatedBg: '#12151c',
      headerBg: 'rgba(0, 0, 0, 0.86)',
      border: 'rgba(255, 255, 255, 0.1)',
      borderStrong: 'rgba(255, 255, 255, 0.18)',
      borderHover: 'rgba(255, 255, 255, 0.26)',
      borderFaint: 'rgba(255, 255, 255, 0.14)',
      divider: 'rgba(255, 255, 255, 0.09)',
      text: '#f5f7fa',
      textSecondary: '#9ca3af',
      textMuted: '#6b7280',
      logoColor: '#ffffff',
      logoColorHover: '#ffffff',
      floatBg: '#181c24',
      chipBg: 'rgba(255, 255, 255, 0.08)',
      inlineCodeBg: 'rgba(255, 255, 255, 0.08)',
      hoverBg: 'rgba(255, 255, 255, 0.08)',
      trackBg: 'rgba(255, 255, 255, 0.09)',
      skeletonBase: 'rgba(255, 255, 255, 0.07)',
      editorFg: '#e5e7eb',
      sidebarFallback: '#050608',
      cardShadow: '0 1px 4px rgba(0, 0, 0, 0.6)',
      cardShadowHover: '0 6px 20px rgba(0, 0, 0, 0.8)',
      stuckShadow: '0 4px 16px rgba(0, 0, 0, 0.75)',
      surfaceBlur: '8px',
      frameActive: '#0b0d11',
      frameInactive: '#000000',
    },
  },
  'classic-dark': {
    id: 'classic-dark',
    kind: 'dark',
    labelKey: 'settings.appearance.presets.classicDark.title',
    defaultLabel: 'Classic Dark',
    descriptionKey: 'settings.appearance.presets.classicDark.description',
    defaultDescription: 'The traditional neutral VS Code-inspired Windhawk dark look.',
    defaultAccent: '#1677ff',
    preview: {
      bg: '#1e1e1e',
      card: '#141414',
      border: '#303030',
      text: '#e0e0e0',
      accent: '#1677ff',
    },
    surface: {
      pageBg: '#1e1e1e',
      cardBg: '#141414',
      cardBgGlass: '#141414',
      cardBgHover: '#1a1a1a',
      elevatedBg: '#262626',
      headerBg: 'rgba(30, 30, 30, 0.92)',
      border: '#303030',
      borderStrong: '#454545',
      borderHover: '#595959',
      borderFaint: 'rgba(255, 255, 255, 0.2)',
      divider: '#454545',
      text: 'rgba(255, 255, 255, 0.85)',
      textSecondary: 'rgba(255, 255, 255, 0.65)',
      textMuted: 'rgba(255, 255, 255, 0.45)',
      logoColor: '#ffffff',
      logoColorHover: '#ffffff',
      floatBg: '#2d2d2d',
      chipBg: 'rgba(255, 255, 255, 0.14)',
      inlineCodeBg: 'rgba(60, 60, 60, 0.4)',
      hoverBg: 'rgba(127, 127, 127, 0.22)',
      trackBg: 'rgba(23, 18, 18, 0.1)',
      skeletonBase: 'rgba(255, 255, 255, 0.08)',
      editorFg: '#d4d4d4',
      sidebarFallback: '#252526',
      cardShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
      cardShadowHover: '0 4px 12px rgba(0, 0, 0, 0.35)',
      stuckShadow:
        '0 1px 2px 0 rgba(255, 255, 255, 0.05), 0 1px 6px -1px rgba(255, 255, 255, 0.03), 0 2px 4px 0 rgba(255, 255, 255, 0.03)',
      surfaceBlur: '0px',
      frameActive: '#3c3c3c',
      frameInactive: '#323233',
    },
  },
  'slate-light': {
    id: 'slate-light',
    kind: 'light',
    labelKey: 'settings.appearance.presets.slateLight.title',
    defaultLabel: 'Slate Light',
    descriptionKey: 'settings.appearance.presets.slateLight.description',
    defaultDescription: 'Crisp, clean daylight surfaces with subtle card elevation.',
    defaultAccent: '#4f46e5',
    preview: {
      bg: '#f4f6f9',
      card: '#ffffff',
      border: '#dde3ec',
      text: '#111827',
      accent: '#4f46e5',
    },
    surface: {
      pageBg: '#f4f6f9',
      cardBg: '#ffffff',
      cardBgGlass: 'rgba(255, 255, 255, 0.86)',
      cardBgHover: '#ffffff',
      elevatedBg: '#ffffff',
      headerBg: 'rgba(244, 246, 249, 0.82)',
      border: '#e2e8f0',
      borderStrong: '#cbd5e1',
      borderHover: '#94a3b8',
      borderFaint: 'rgba(15, 23, 42, 0.12)',
      divider: '#e2e8f0',
      text: '#0f172a',
      textSecondary: '#475569',
      textMuted: '#64748b',
      logoColor: '#0f172a',
      logoColorHover: '#020617',
      floatBg: '#ffffff',
      chipBg: 'rgba(15, 23, 42, 0.06)',
      inlineCodeBg: 'rgba(15, 23, 42, 0.06)',
      hoverBg: 'rgba(15, 23, 42, 0.05)',
      trackBg: 'rgba(15, 23, 42, 0.08)',
      skeletonBase: 'rgba(15, 23, 42, 0.06)',
      editorFg: '#1e293b',
      sidebarFallback: '#eceff4',
      cardShadow:
        '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
      cardShadowHover: '0 8px 20px rgba(15, 23, 42, 0.09)',
      stuckShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
      surfaceBlur: '10px',
      frameActive: '#e6eaf0',
      frameInactive: '#eef1f6',
    },
  },
};

export const THEME_PRESET_LIST: readonly ThemePreset[] = [
  THEME_PRESETS.obsidian,
  THEME_PRESETS['phoenix-ember'],
  THEME_PRESETS.midnight,
  THEME_PRESETS.nord,
  THEME_PRESETS.amoled,
  THEME_PRESETS['classic-dark'],
  THEME_PRESETS['slate-light'],
];

export function isDarkThemePresetId(value: unknown): value is DarkThemePresetId {
  return (
    value === 'obsidian' ||
    value === 'phoenix-ember' ||
    value === 'midnight' ||
    value === 'nord' ||
    value === 'amoled' ||
    value === 'classic-dark'
  );
}

export function isThemePresetId(value: unknown): value is ThemePresetId {
  return isDarkThemePresetId(value) || value === 'slate-light';
}

export function isUiDensity(value: unknown): value is UiDensity {
  return value === 'comfortable' || value === 'compact';
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function normalizeHexColor(
  value: unknown,
  fallback = DEFAULT_ACCENT_COLOR
): string {
  if (isValidHexColor(value)) {
    return value.toLowerCase();
  }
  return fallback;
}

export function withHexAlpha(hexColor: string, alpha: number): string {
  const safeHex = normalizeHexColor(hexColor);
  const r = parseInt(safeHex.slice(1, 3), 16);
  const g = parseInt(safeHex.slice(3, 5), 16);
  const b = parseInt(safeHex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function shiftHexBrightness(hexColor: string, amount: number): string {
  const safeHex = normalizeHexColor(hexColor);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(parseInt(safeHex.slice(1, 3), 16) + amount);
  const g = clamp(parseInt(safeHex.slice(3, 5), 16) + amount);
  const b = clamp(parseInt(safeHex.slice(5, 7), 16) + amount);
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function resolveActivePreset(
  resolvedKind: 'dark' | 'light',
  darkPreset: DarkThemePresetId
): ThemePreset {
  if (resolvedKind === 'light') {
    return THEME_PRESETS[DEFAULT_LIGHT_PRESET];
  }
  return THEME_PRESETS[darkPreset] ?? THEME_PRESETS[DEFAULT_DARK_PRESET];
}

export interface PortableThemePayload {
  schema: 'windhawk-phoenix-theme-v1';
  mode: 'dark' | 'light' | 'auto';
  darkPreset: DarkThemePresetId;
  accentColor: string;
  subtleEffects: boolean;
  density: UiDensity;
}

export function serializeThemePayload(payload: PortableThemePayload): string {
  return JSON.stringify(payload, null, 2);
}

export function parseThemePayload(raw: string): PortableThemePayload | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    const mode =
      obj['mode'] === 'dark' || obj['mode'] === 'light' || obj['mode'] === 'auto'
        ? obj['mode']
        : null;
    const darkPreset = isDarkThemePresetId(obj['darkPreset'])
      ? obj['darkPreset']
      : null;
    const accentColor = isValidHexColor(obj['accentColor'])
      ? obj['accentColor'].toLowerCase()
      : null;
    const subtleEffects =
      typeof obj['subtleEffects'] === 'boolean' ? obj['subtleEffects'] : true;
    const density = isUiDensity(obj['density'])
      ? obj['density']
      : DEFAULT_UI_DENSITY;

    if (!mode && !darkPreset && !accentColor) {
      return null;
    }

    return {
      schema: 'windhawk-phoenix-theme-v1',
      mode: mode ?? 'dark',
      darkPreset: darkPreset ?? DEFAULT_DARK_PRESET,
      accentColor: accentColor ?? DEFAULT_ACCENT_COLOR,
      subtleEffects,
      density,
    };
  } catch {
    return null;
  }
}
