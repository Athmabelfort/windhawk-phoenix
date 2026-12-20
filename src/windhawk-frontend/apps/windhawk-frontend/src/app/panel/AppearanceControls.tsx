import { useTheme } from '@app/theme';
import {
  ACCENT_COLOR_PRESETS,
  THEME_PRESET_LIST,
  type ThemePreset,
} from '@app/themePresets';
import {
  faCheck,
  faPalette,
  faRotateLeft,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Popover, Segmented, Switch, Tooltip } from 'antd';
import { HexColorPicker } from 'react-colorful';
import { useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';

const Container = styled.div<{ $compact?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $compact }) => ($compact ? '14px' : '18px')};
  width: ${({ $compact }) => ($compact ? '310px' : '100%')};
  max-width: ${({ $compact }) => ($compact ? '310px' : '560px')};
`;

const SectionBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SectionLabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const SectionLabel = styled.span`
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--whui-text-secondary);
`;

const PresetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
`;

const PresetButton = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border-radius: 10px;
  border: 1px solid
    ${({ $active }) =>
      $active ? 'var(--whui-primary)' : 'var(--whui-card-border)'};
  background: ${({ $active }) =>
    $active ? 'var(--whui-accent-soft)' : 'var(--whui-card-background-color)'};
  color: var(--whui-text);
  text-align: start;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease,
    transform 0.16s ease;

  &:hover {
    border-color: ${({ $active }) =>
      $active ? 'var(--whui-primary)' : 'var(--whui-card-border-hover)'};
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid var(--whui-focus-border);
    outline-offset: 1px;
  }
`;

const PresetThumb = styled.div<{
  $bg: string;
  $border: string;
}>`
  position: relative;
  height: 40px;
  border-radius: 7px;
  padding: 6px;
  background: ${({ $bg }) => $bg};
  border: 1px solid ${({ $border }) => $border};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
`;

const ThumbBar = styled.div<{ $accent: string; $card: string }>`
  display: flex;
  align-items: center;
  justify-content: space-between;

  &::before {
    content: '';
    width: 24px;
    height: 4px;
    border-radius: 99px;
    background: ${({ $accent }) => $accent};
  }

  &::after {
    content: '';
    width: 14px;
    height: 4px;
    border-radius: 99px;
    background: ${({ $card }) => $card};
    opacity: 0.9;
  }
`;

const ThumbCards = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
`;

const ThumbMiniCard = styled.div<{ $card: string; $border: string }>`
  height: 14px;
  border-radius: 4px;
  background: ${({ $card }) => $card};
  border: 1px solid ${({ $border }) => $border};
`;

const PresetMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
`;

const PresetTitle = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: var(--whui-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ActiveCheck = styled.span`
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: var(--whui-primary);
  color: #ffffff;
  font-size: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
`;

const SwatchRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
`;

const SwatchButton = styled.button<{ $color: string; $active: boolean }>`
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: 2px solid transparent;
  background: ${({ $color }) => $color};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 10px;
  cursor: pointer;
  padding: 0;
  transition: transform 0.14s ease, box-shadow 0.14s ease;

  ${({ $active, $color }) =>
    $active &&
    css`
      box-shadow: 0 0 0 2px var(--whui-modal-background-color),
        0 0 0 4px ${$color};
      transform: scale(1.06);
    `}

  &:hover {
    transform: scale(1.1);
  }

  &:focus-visible {
    outline: 2px solid var(--whui-focus-border);
    outline-offset: 2px;
  }
`;

const CustomColorTrigger = styled.button<{ $color: string; $active: boolean }>`
  height: 26px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid
    ${({ $active }) =>
      $active ? 'var(--whui-primary)' : 'var(--whui-border-strong)'};
  background: ${({ $active }) =>
    $active ? 'var(--whui-accent-soft)' : 'transparent'};
  color: var(--whui-text-secondary);
  font-size: 11px;
  font-family: monospace;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;

  &:hover {
    color: var(--whui-text);
    border-color: var(--whui-primary);
  }
`;

const CustomColorDot = styled.span<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: ${({ $color }) => $color};
  border: 1px solid rgba(255, 255, 255, 0.25);
`;

const EffectsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 4px;
  border-top: 1px solid var(--whui-divider);
`;

const EffectsLabelGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
`;

const EffectsTitle = styled.span`
  font-size: 13px;
  color: var(--whui-text);
`;

const EffectsHint = styled.span`
  font-size: 11px;
  color: var(--whui-text-muted);
`;

const ColorPickerWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px;

  .react-colorful {
    width: 196px;
    height: 156px;
  }
`;

export interface AppearanceControlsProps {
  compact?: boolean;
}

export function AppearanceControls({ compact = false }: AppearanceControlsProps) {
  const { t } = useTranslation();
  const {
    theme,
    setTheme,
    activePreset,
    accentColor,
    subtleEffects,
    setPreset,
    setAccentColor,
    setSubtleEffects,
    resetAppearance,
  } = useTheme();

  const isCustomAccent = !ACCENT_COLOR_PRESETS.some(
    (preset) => preset.hex.toLowerCase() === accentColor.toLowerCase()
  );

  const renderPresetCard = (preset: ThemePreset) => {
    const isActive = activePreset.id === preset.id;
    return (
      <PresetButton
        key={preset.id}
        type="button"
        $active={isActive}
        data-testid={`theme-preset-${preset.id}`}
        onClick={() => setPreset(preset.id)}
      >
        <PresetThumb $bg={preset.preview.bg} $border={preset.preview.border}>
          <ThumbBar $accent={accentColor} $card={preset.preview.card} />
          <ThumbCards>
            <ThumbMiniCard
              $card={preset.preview.card}
              $border={preset.preview.border}
            />
            <ThumbMiniCard
              $card={preset.preview.card}
              $border={preset.preview.border}
            />
          </ThumbCards>
        </PresetThumb>
        <PresetMeta>
          <PresetTitle>
            {t(preset.labelKey, { defaultValue: preset.defaultLabel })}
          </PresetTitle>
          {isActive && (
            <ActiveCheck aria-hidden>
              <FontAwesomeIcon icon={faCheck} />
            </ActiveCheck>
          )}
        </PresetMeta>
      </PresetButton>
    );
  };

  return (
    <Container $compact={compact} data-testid="appearance-controls">
      <SectionBlock>
        <SectionLabelRow>
          <SectionLabel>
            {t('settings.appearance.modeLabel', { defaultValue: 'Color mode' })}
          </SectionLabel>
          <Button
            type="link"
            size="small"
            style={{ padding: 0, height: 'auto', fontSize: 12 }}
            onClick={resetAppearance}
          >
            <FontAwesomeIcon icon={faRotateLeft} style={{ marginInlineEnd: 4 }} />
            {t('settings.appearance.reset', { defaultValue: 'Reset' })}
          </Button>
        </SectionLabelRow>
        <Segmented
          block={compact}
          value={theme}
          onChange={(value) => {
            setTheme(value === 'light' || value === 'auto' ? value : 'dark');
          }}
          options={[
            { label: t('settings.theme.dark'), value: 'dark', title: '' },
            { label: t('settings.theme.light'), value: 'light', title: '' },
            { label: t('settings.theme.system'), value: 'auto', title: '' },
          ]}
        />
      </SectionBlock>

      <SectionBlock>
        <SectionLabel>
          {t('settings.appearance.presetLabel', { defaultValue: 'Theme style' })}
        </SectionLabel>
        <PresetGrid>{THEME_PRESET_LIST.map(renderPresetCard)}</PresetGrid>
      </SectionBlock>

      <SectionBlock>
        <SectionLabel>
          {t('settings.appearance.accentLabel', { defaultValue: 'Accent color' })}
        </SectionLabel>
        <SwatchRow>
          {ACCENT_COLOR_PRESETS.map((swatch) => {
            const active =
              accentColor.toLowerCase() === swatch.hex.toLowerCase();
            const label = t(swatch.labelKey, {
              defaultValue: swatch.defaultLabel,
            }) as string;
            return (
              <Tooltip key={swatch.id} title={label}>
                <SwatchButton
                  type="button"
                  $color={swatch.hex}
                  $active={active}
                  aria-label={label}
                  data-testid={`accent-swatch-${swatch.id}`}
                  onClick={() => setAccentColor(swatch.hex)}
                >
                  {active && <FontAwesomeIcon icon={faCheck} />}
                </SwatchButton>
              </Tooltip>
            );
          })}
          <Popover
            trigger={['click']}
            placement="bottomRight"
            content={
              <ColorPickerWrapper>
                <HexColorPicker color={accentColor} onChange={setAccentColor} />
              </ColorPickerWrapper>
            }
          >
            <CustomColorTrigger
              type="button"
              $color={accentColor}
              $active={isCustomAccent}
              data-testid="accent-custom-picker"
            >
              <CustomColorDot $color={accentColor} />
              <span>{accentColor.toUpperCase()}</span>
            </CustomColorTrigger>
          </Popover>
        </SwatchRow>
      </SectionBlock>

      <EffectsRow>
        <EffectsLabelGroup>
          <EffectsTitle>
            {t('settings.appearance.subtleEffects.title', {
              defaultValue: 'Subtle glass & glow surfaces',
            })}
          </EffectsTitle>
          <EffectsHint>
            {t('settings.appearance.subtleEffects.description', {
              defaultValue: 'Soft translucent cards and ambient depth.',
            })}
          </EffectsHint>
        </EffectsLabelGroup>
        <Switch
          size="small"
          checked={subtleEffects}
          onChange={setSubtleEffects}
          data-testid="appearance-subtle-effects-switch"
        />
      </EffectsRow>
    </Container>
  );
}

const QuickAppearanceButton = styled(Button)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 8px;
`;

const AccentDot = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 0 2px var(--whui-accent-soft);
`;

export function AppearancePopoverButton() {
  const { t } = useTranslation();
  const { accentColor } = useTheme();
  const label = t('settings.appearance.quickButton', {
    defaultValue: 'Appearance',
  }) as string;

  return (
    <Popover
      trigger={['click']}
      placement="bottomRight"
      content={<AppearanceControls compact />}
    >
      <Tooltip title={label} placement="bottom">
        <QuickAppearanceButton
          type="text"
          aria-label={label}
          data-testid="header-appearance-button"
        >
          <FontAwesomeIcon icon={faPalette} />
          <AccentDot $color={accentColor} aria-hidden />
        </QuickAppearanceButton>
      </Tooltip>
    </Popover>
  );
}
