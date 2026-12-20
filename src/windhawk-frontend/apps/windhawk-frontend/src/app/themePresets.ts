// Visual theme presets and customizable appearance definitions for Windhawk UI.
// Built to keep Obsidian Minimal as the refined, minimalist modern-dark default
// while letting users switch surface styles, accent colors, and subtle glass
// elevation effects without breaking the IPC contract or Windows High Contrast.

export type DarkThemePresetId = 'obsidian' | 'midnight' | 'classic-dark';
export type LightThemePresetId = 'slate-light';
export type ThemePresetId = DarkThemePresetId | LightThemePresetId;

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

export const ACCENT_COLOR_PRESETS: readonly AccentColorPreset[] = [
  {
    id: 'indigo',
    hex: '#6366f1',
    labelKey: 'settings.appearance.accents.indigo',
    defaultLabel: 'Indigo',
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
      cardShadow: '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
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
  THEME_PRESETS.midnight,
  THEME_PRESETS['classic-dark'],
  THEME_PRESETS['slate-light'],
];

export function isThemePresetId(value: unknown): value is ThemePresetId {
  return (
    value === 'obsidian' ||
    value === 'midnight' ||
    value === 'classic-dark' ||
    value === 'slate-light'
  );
}

export function isDarkThemePresetId(value: unknown): value is DarkThemePresetId {
  return value === 'obsidian' || value === 'midnight' || value === 'classic-dark';
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function normalizeHexColor(value: unknown, fallback = DEFAULT_ACCENT_COLOR): string {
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
