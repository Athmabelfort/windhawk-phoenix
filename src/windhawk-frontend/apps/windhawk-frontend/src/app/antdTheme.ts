import { type ConfigProviderProps, theme, type ThemeConfig } from 'antd';
import type { CSSProperties } from 'react';

import type { ResolvedTheme } from './theme';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_DARK_PRESET,
  DEFAULT_UI_DENSITY,
  normalizeHexColor,
  resolveActivePreset,
  shiftHexBrightness,
  type DarkThemePresetId,
  type ThemePreset,
  type UiDensity,
  withHexAlpha,
} from './themePresets';

// antd's theme for each of the app's themes and customizable presets, plus the
// --whui-* variables the app's own styles read. The variables that name an antd
// color are read off the same tokens antd draws with, so the two cannot drift
// apart.

const ALGORITHM = {
  dark: theme.darkAlgorithm,
  light: theme.defaultAlgorithm,
};

// Deeper than antd's #fadb14, so the stars do not wash out on a light card.
const LIGHT_RATE_STAR = '#e6c200';

export interface ThemeAppearanceConfig {
  darkPreset: DarkThemePresetId;
  accentColor: string;
  subtleEffects: boolean;
  density: UiDensity;
}

export const DEFAULT_APPEARANCE_CONFIG: ThemeAppearanceConfig = {
  darkPreset: DEFAULT_DARK_PRESET,
  accentColor: DEFAULT_ACCENT_COLOR,
  subtleEffects: true,
  density: DEFAULT_UI_DENSITY,
};

function buildAntdThemeForPreset(
  resolved: ResolvedTheme,
  preset: ThemePreset,
  accentColor: string
): ThemeConfig {
  const algorithm = ALGORITHM[resolved];
  const colorPrimary = normalizeHexColor(accentColor, preset.defaultAccent);
  const { surface } = preset;

  const seedTokens = {
    colorPrimary,
    colorBgBase: surface.pageBg,
    colorBgContainer: surface.cardBg,
    colorBgElevated: surface.elevatedBg,
    colorText: surface.text,
    colorTextSecondary: surface.textSecondary,
    colorTextTertiary: surface.textMuted,
    colorBorder: surface.borderStrong,
    colorBorderSecondary: surface.border,
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    fontFamily:
      "'Segoe UI Variable', 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Inter', Roboto, 'Helvetica Neue', Arial, sans-serif",
  };

  const base = theme.getDesignToken({ algorithm, token: seedTokens });

  // The app's standard outlined button is a ghost one, on whichever surface
  // holds it. antd means ghost for a colored background, and draws it in the
  // container color, which on the app's surfaces is no color at all.
  const Button = {
    defaultGhostColor: base.colorText,
    defaultGhostBorderColor: surface.borderStrong,
    borderRadius: 8,
    borderRadiusSM: 6,
  };

  // antd draws a slider's track and handle in the primary's pale border tint
  // until it is hovered, which reads as disabled beside a checked switch or
  // checkbox. They take the primary and its hover color, as those do.
  const Slider = {
    trackBg: base.colorPrimary,
    trackHoverBg: base.colorPrimaryHover,
    handleColor: base.colorPrimary,
    dotActiveBorderColor: base.colorPrimary,
    colorPrimaryBorderHover: base.colorPrimaryHover,
  };

  const Card = {
    colorBgContainer: surface.cardBg,
    colorBorderSecondary: surface.border,
    borderRadiusLG: 12,
    ...(resolved === 'light' && { colorTextDescription: surface.textMuted }),
  };

  const Input = {
    colorBgContainer: resolved === 'dark' ? surface.cardBg : '#ffffff',
    activeBorderColor: base.colorPrimary,
    hoverBorderColor: surface.borderHover,
    borderRadius: 8,
  };

  const Segmented = {
    trackBg: resolved === 'dark' ? surface.chipBg : base.colorFillTertiary,
    itemSelectedBg: resolved === 'dark' ? surface.floatBg : '#ffffff',
    borderRadius: 8,
    borderRadiusSM: 6,
  };

  if (resolved === 'dark') {
    const floating = { colorBgElevated: surface.elevatedBg };
    return {
      algorithm,
      token: seedTokens,
      components: {
        Button,
        Slider,
        Card,
        Input,
        Segmented,
        Popover: { ...floating, colorText: surface.text },
        Dropdown: floating,
        Select: floating,
        Modal: {
          contentBg: surface.elevatedBg,
          headerBg: surface.elevatedBg,
          footerBg: 'transparent',
        },
        Tooltip: {
          colorBgSpotlight: surface.floatBg,
          colorTextLightSolid: surface.text,
        },
      },
    };
  }

  return {
    algorithm,
    token: {
      ...seedTokens,
      colorBorderSecondary: surface.border,
    },
    components: {
      Button,
      Slider,
      Card,
      Input,
      Segmented,
      Tooltip: {
        colorBgSpotlight: surface.elevatedBg,
        colorTextLightSolid: surface.text,
      },
      Rate: { starColor: LIGHT_RATE_STAR, starBg: base.colorFill },
      Tag: { colorWarning: base.gold9, colorWarningBg: base.gold3 },
      Listy: { colorSplit: surface.border },
    },
  };
}

const themeCache = new Map<string, ThemeConfig>();

export function antdTheme(
  resolved: ResolvedTheme,
  appearance: ThemeAppearanceConfig = DEFAULT_APPEARANCE_CONFIG
): ThemeConfig {
  const preset = resolveActivePreset(resolved, appearance.darkPreset);
  const accent = normalizeHexColor(appearance.accentColor, preset.defaultAccent);
  const cacheKey = `${resolved}:${preset.id}:${accent}`;
  const cached = themeCache.get(cacheKey);
  if (cached) {
    return cached;
  }
  const built = buildAntdThemeForPreset(resolved, preset, accent);
  if (themeCache.size > 32) {
    themeCache.clear();
  }
  themeCache.set(cacheKey, built);
  return built;
}

// antd pads a dialog's container around its body, so a body the app scrolls or
// clips would cut a focused control's ring off at its edge and scroll inside the
// padding. The body reaches across the inline padding and takes it as its own.
const MODAL_TOKENS = theme.getDesignToken();
const MODAL_INSET = MODAL_TOKENS.paddingContentHorizontalLG;

export const ANTD_MODAL_CONFIG: ConfigProviderProps['modal'] = {
  styles: {
    body: { marginInline: -MODAL_INSET, paddingInline: MODAL_INSET },
  },
};

// The same across the bottom padding, for a dialog with no footer: a body that
// scrolls runs to the dialog's edge, and the dialog clips it, scrollbar
// included, to its rounded corners.
export const MODAL_FOOTERLESS_STYLES: Record<'container' | 'body', CSSProperties> = {
  container: { overflow: 'hidden' },
  body: {
    marginBottom: -MODAL_TOKENS.paddingMD,
    paddingBottom: MODAL_TOKENS.paddingMD,
  },
};

function diffPalette(resolved: ResolvedTheme): Record<string, string> {
  if (resolved === 'dark') {
    return {
      '--whui-preformat': '#d7ba7d',
      '--whui-setting-unsaved': '#e09f1f',
      '--whui-diff-gutter-insert': '#0b2a24',
      '--whui-diff-gutter-delete': '#2f1622',
      '--whui-diff-code-insert': '#0b2a24',
      '--whui-diff-code-delete': '#2f1622',
      '--whui-diff-code-insert-edit': '#0d4c37',
      '--whui-diff-code-delete-edit': '#552438',
      '--whui-diff-omit': 'rgba(255, 255, 255, 0.04)',
      '--whui-external-mod-icon': '#fadb14',
      '--whui-external-mod-icon-edge': '#fadb14',
      '--whui-external-mod-icon-mark': 'rgba(0, 0, 0, 0.88)',
    };
  }
  return {
    '--whui-preformat': '#a31515',
    '--whui-setting-unsaved': '#d48806',
    '--whui-diff-gutter-insert': '#cdffd8',
    '--whui-diff-gutter-delete': '#ffdce0',
    '--whui-diff-code-insert': '#e6ffed',
    '--whui-diff-code-delete': '#ffeef0',
    '--whui-diff-code-insert-edit': '#acf2bd',
    '--whui-diff-code-delete-edit': '#fdb8c0',
    '--whui-diff-omit': 'rgba(0, 0, 0, 0.03)',
    '--whui-external-mod-icon': '#fadb14',
    '--whui-external-mod-icon-edge': '#d4b106',
    '--whui-external-mod-icon-mark': 'rgba(0, 0, 0, 0.88)',
  };
}

export function themeVariables(
  resolved: ResolvedTheme,
  appearance: ThemeAppearanceConfig = DEFAULT_APPEARANCE_CONFIG
): Record<string, string> {
  const preset = resolveActivePreset(resolved, appearance.darkPreset);
  const { surface } = preset;
  const accent = normalizeHexColor(appearance.accentColor, preset.defaultAccent);
  const config = antdTheme(resolved, appearance);
  const token = theme.getDesignToken(config);

  const linkColor =
    resolved === 'dark' ? shiftHexBrightness(accent, 34) : accent;
  const linkHover =
    resolved === 'dark'
      ? shiftHexBrightness(accent, 58)
      : shiftHexBrightness(accent, -18);

  const cardSurface = appearance.subtleEffects
    ? surface.cardBgGlass
    : surface.cardBg;
  const blurValue = appearance.subtleEffects ? surface.surfaceBlur : '0px';
  const compact = appearance.density === 'compact';

  return {
    '--whui-card-padding': compact ? '12px' : '16px',
    '--whui-grid-gap': compact ? '12px' : '20px',
    '--whui-header-padding-y': compact ? '8px' : '12px',
    '--whui-card-actions-gap': compact ? '10px' : '16px',
    '--whui-background-color': surface.pageBg,
    '--whui-text': surface.text,
    '--whui-text-secondary': surface.textSecondary,
    '--whui-text-muted': surface.textMuted,
    '--whui-font-family': token.fontFamily,
    '--whui-logo-color': surface.logoColor,
    '--whui-logo-color-hover': surface.logoColorHover,
    '--whui-card-background-color': surface.cardBg,
    '--whui-card-bg': cardSurface,
    '--whui-card-bg-hover': surface.cardBgHover,
    '--whui-card-border': surface.border,
    '--whui-card-border-hover': surface.borderHover,
    '--whui-card-shadow': surface.cardShadow,
    '--whui-card-shadow-hover': surface.cardShadowHover,
    '--whui-header-bg': surface.headerBg,
    '--whui-surface-blur': blurValue,
    '--whui-modal-background-color': surface.elevatedBg,
    '--whui-primary': accent,
    '--whui-accent-soft': withHexAlpha(accent, resolved === 'dark' ? 0.16 : 0.11),
    '--whui-accent-soft-hover': withHexAlpha(accent, resolved === 'dark' ? 0.24 : 0.18),
    '--whui-accent-border': withHexAlpha(accent, resolved === 'dark' ? 0.42 : 0.35),
    '--whui-link': linkColor,
    '--whui-link-hover': linkHover,
    '--whui-focus-border': accent,
    '--whui-focus-ring': withHexAlpha(accent, resolved === 'dark' ? 0.32 : 0.22),
    '--whui-border': surface.border,
    '--whui-border-strong': surface.borderStrong,
    '--whui-border-faint': surface.borderFaint,
    '--whui-divider': surface.divider,
    '--whui-float-bg': surface.floatBg,
    '--whui-chip-bg': surface.chipBg,
    '--whui-inline-code-bg': surface.inlineCodeBg,
    '--whui-hover-bg': surface.hoverBg,
    '--whui-track-bg': surface.trackBg,
    '--whui-skeleton-base': surface.skeletonBase,
    '--whui-editor-fg': surface.editorFg,
    '--whui-error': token.colorError,
    '--whui-warning': resolved === 'light' ? token.gold7 : token.colorWarning,
    '--whui-success': resolved === 'dark' ? '#34d399' : '#16a34a',
    '--whui-radius-sm': `${token.borderRadiusSM}px`,
    '--whui-radius': `${token.borderRadius}px`,
    '--whui-radius-lg': `${token.borderRadiusLG}px`,
    '--whui-stuck-shadow': surface.stuckShadow,
    '--whui-rate-star': resolved === 'light' ? LIGHT_RATE_STAR : token.yellow6,
    ...(resolved === 'dark' && {
      '--whui-floating-link': shiftHexBrightness(accent, 48),
      '--whui-floating-link-hover': shiftHexBrightness(accent, 72),
    }),
    '--whui-setting-non-default': accent,
    '--whui-setting-moved-bg': withHexAlpha(accent, 0.2),
    '--whui-selected-bg': withHexAlpha(accent, resolved === 'dark' ? 0.16 : 0.12),
    ...diffPalette(resolved),
  };
}

const VARIABLES_STYLE_ID = 'whui-theme-variables';

function themeRules(
  resolved: ResolvedTheme,
  appearance: ThemeAppearanceConfig
) {
  const preset = resolveActivePreset(resolved, appearance.darkPreset);
  const body = `body[data-theme="${resolved}"]`;
  const declarations = Object.entries(themeVariables(resolved, appearance))
    .map(([name, value]) => `${name}: ${value};`)
    .join(' ');
  return (
    `${body} { ${declarations} }\n` +
    `${body}[data-content="sidebar"] { --whui-background-color: ` +
    `var(--vscode-sideBar-background, ${preset.surface.sidebarFallback}); }`
  );
}

// Installs or updates the CSS custom properties for both light and dark modes
// keyed by `body[data-theme]`, reflecting the current preset, accent color,
// and surface effect preference.
export function installThemeVariables(
  appearance: ThemeAppearanceConfig = DEFAULT_APPEARANCE_CONFIG
) {
  let style = document.getElementById(
    VARIABLES_STYLE_ID
  ) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = VARIABLES_STYLE_ID;
    document.head.appendChild(style);
  }
  const nextCss = `${themeRules('dark', appearance)}\n${themeRules('light', appearance)}`;
  if (style.textContent !== nextCss) {
    style.textContent = nextCss;
  }
}
