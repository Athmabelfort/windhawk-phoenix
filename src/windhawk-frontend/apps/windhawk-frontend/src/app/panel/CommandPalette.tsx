import { useTheme } from '@app/theme';
import { THEME_PRESET_LIST } from '@app/themePresets';
import { getDisplayModId } from '@app/utils';
import { useEnableMod, useGetInstalledMods } from '@app/webviewIPC';
import {
  faCog,
  faCompress,
  faExpand,
  faHome,
  faInfo,
  faLayerGroup,
  faList,
  faPalette,
  faPause,
  faPlay,
  faPowerOff,
  faSearch,
  faSliders,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { App, Input, Modal, type InputRef } from 'antd';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import styled, { css } from 'styled-components';
import {
  applyEnabledModSet,
  collectRunningModIds,
  useModProfiles,
} from './mods-browser/useModProfiles';
import { type InstalledModEntry } from './shared/installedMod';
import { modIsRunning } from './shared/nukedMod';

const openListeners = new Set<() => void>();

export function openCommandPalette(): void {
  for (const listener of openListeners) {
    listener();
  }
}

const PaletteModal = styled(Modal)`
  .ant-modal-content {
    padding: 0 !important;
    overflow: hidden;
    border-radius: 14px;
    border: 1px solid var(--whui-border-strong);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.52);
  }

  .ant-modal-body {
    margin: 0 !important;
    padding: 0 !important;
  }
`;

const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--whui-divider);
`;

const PaletteInput = styled(Input)`
  && {
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
    font-size: 15px;
    padding: 4px 0;
  }
`;

const EscBadge = styled.kbd`
  padding: 2px 6px;
  border-radius: 5px;
  border: 1px solid var(--whui-border-strong);
  background: var(--whui-chip-bg);
  color: var(--whui-text-muted);
  font-size: 11px;
  font-family: monospace;
  flex: none;
`;

const ResultsList = styled.div`
  max-height: 410px;
  overflow-y: auto;
  padding: 8px;
`;

const GroupHeading = styled.div`
  padding: 6px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--whui-text-muted);
`;

const CommandRow = styled.div<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  color: var(--whui-text);
  transition: background-color 0.1s ease;

  ${({ $selected }) =>
    $selected
      ? css`
          background: var(--whui-accent-soft);
          outline: 1px solid var(--whui-accent-border);
        `
      : css`
          &:hover {
            background: var(--whui-hover-bg);
          }
        `}
`;

const CommandIcon = styled.span<{ $activeDot?: boolean }>`
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: var(--whui-chip-bg);
  color: ${({ $activeDot }) =>
    $activeDot ? 'var(--whui-success)' : 'var(--whui-text-secondary)'};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex: none;
`;

const CommandMeta = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const CommandTitle = styled.span`
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CommandSubtitle = styled.span`
  font-size: 11px;
  color: var(--whui-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const InlineActions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
`;

const MiniActionButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid
    ${({ $active }) =>
      $active ? 'var(--whui-accent-border)' : 'var(--whui-border)'};
  background: ${({ $active }) =>
    $active ? 'var(--whui-accent-soft)' : 'var(--whui-chip-bg)'};
  color: var(--whui-text-secondary);
  font-size: 11px;
  cursor: pointer;

  &:hover {
    color: var(--whui-text);
    border-color: var(--whui-primary);
  }
`;

const EmptyResult = styled.div`
  padding: 28px 16px;
  text-align: center;
  color: var(--whui-text-muted);
  font-size: 13px;
`;

const FooterHint = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  border-top: 1px solid var(--whui-divider);
  font-size: 11px;
  color: var(--whui-text-muted);
  background: var(--whui-chip-bg);
`;

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords: string;
  icon: IconDefinition;
  activeDot?: boolean;
  onSelect: () => void;
  secondaryActions?: {
    label: string;
    icon: IconDefinition;
    active?: boolean;
    onClick: () => void;
  }[];
}

export function CommandPalette() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { activePreset, density, setPreset, setDensity } = useTheme();
  const { profiles, safePause, selectActiveProfile, setSafePause } =
    useModProfiles();
  const { getInstalledMods } = useGetInstalledMods();
  const { enableMod } = useEnableMod();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [installedMods, setInstalledMods] = useState<
    Record<string, InstalledModEntry>
  >({});

  const inputRef = useRef<InputRef>(null);

  const loadMods = useCallback(async () => {
    const result = await getInstalledMods({});
    if (result.status === 'reply') {
      setInstalledMods(result.data.installedMods);
    }
  }, [getInstalledMods]);

  const handleOpen = useCallback(() => {
    setOpen(true);
    setQuery('');
    setSelectedIndex(0);
    void loadMods();
    setTimeout(() => inputRef.current?.focus(), 20);
  }, [loadMods]);

  useEffect(() => {
    openListeners.add(handleOpen);
    return () => {
      openListeners.delete(handleOpen);
    };
  }, [handleOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          handleOpen();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleOpen]);

  const handleToggleMod = useCallback(
    async (modId: string, nextEnable: boolean, modTitle: string) => {
      const result = await enableMod({ modId, enable: nextEnable });
      if (result.status === 'reply' && result.data.succeeded) {
        setInstalledMods((prev) => {
          const entry = prev[modId];
          if (!entry?.config) {
            return prev;
          }
          return {
            ...prev,
            [modId]: {
              ...entry,
              config: { ...entry.config, disabled: !nextEnable },
            },
          };
        });
        void message.success(
          nextEnable
            ? t('commandPalette.modEnabled', {
                name: modTitle,
                defaultValue: `Enabled "${modTitle}"`,
              })
            : t('commandPalette.modDisabled', {
                name: modTitle,
                defaultValue: `Disabled "${modTitle}"`,
              })
        );
      }
    },
    [enableMod, message, t]
  );

  const allItems = useMemo<PaletteItem[]>(() => {
    const modGroup = t('commandPalette.groups.mods', {
      defaultValue: 'Installed Mods',
    }) as string;
    const navGroup = t('commandPalette.groups.navigation', {
      defaultValue: 'Navigation & Actions',
    }) as string;
    const profilesGroup = t('commandPalette.groups.profiles', {
      defaultValue: 'Mod Profiles',
    }) as string;
    const themesGroup = t('commandPalette.groups.themes', {
      defaultValue: 'Theme Presets',
    }) as string;

    const modItems: PaletteItem[] = Object.entries(installedMods)
      .sort((a, b) =>
        (a[1].metadata?.name || a[0]).localeCompare(
          b[1].metadata?.name || b[0]
        )
      )
      .map(([modId, mod]) => {
        const title = mod.metadata?.name || getDisplayModId(modId);
        const running = modIsRunning(mod.config);
        const canToggle = !!mod.config && !mod.config.nuked;
        return {
          id: `mod:${modId}`,
          group: modGroup,
          title,
          subtitle: mod.metadata?.description || modId,
          keywords: `${title} ${modId} ${mod.metadata?.description ?? ''} ${(mod.metadata?.include ?? []).join(' ')}`.toLowerCase(),
          icon: faPowerOff,
          activeDot: running,
          onSelect: () => {
            setOpen(false);
            navigate(`/mods/local/${modId}`);
          },
          secondaryActions: [
            {
              label: t('mod.quickSettings', {
                defaultValue: 'Settings',
              }) as string,
              icon: faSliders,
              onClick: () => {
                setOpen(false);
                navigate(`/mods/local/${modId}?tab=settings`);
              },
            },
            ...(canToggle
              ? [
                  {
                    label: running
                      ? (t('mod.disable') as string)
                      : (t('mod.enable') as string),
                    icon: faPowerOff,
                    active: running,
                    onClick: () => {
                      void handleToggleMod(modId, !running, title);
                    },
                  },
                ]
              : []),
          ],
        };
      });

    const profileItems: PaletteItem[] = profiles.map((profile) => ({
      id: `profile:${profile.id}`,
      group: profilesGroup,
      title: profile.name,
      subtitle: t('home.profiles.modCount', {
        count: profile.enabledModIds.length,
        defaultValue: `${profile.enabledModIds.length} active mods`,
      }) as string,
      keywords: `profile perfil ${profile.name}`.toLowerCase(),
      icon: faLayerGroup,
      onSelect: () => {
        void (async () => {
          await applyEnabledModSet(
            new Set(profile.enabledModIds),
            installedMods,
            enableMod
          );
          selectActiveProfile(profile.id);
          if (safePause) {
            setSafePause(null);
          }
          setOpen(false);
          void message.success(
            t('home.profiles.applied', {
              name: profile.name,
              defaultValue: `Profile "${profile.name}" applied.`,
            })
          );
        })();
      },
    }));

    const navItems: PaletteItem[] = [
      {
        id: 'nav:home',
        group: navGroup,
        title: t('appHeader.home'),
        subtitle: t('home.installedMods.title'),
        keywords: 'home inicio installed mods',
        icon: faHome,
        onSelect: () => {
          setOpen(false);
          navigate('/');
        },
      },
      {
        id: 'nav:explore',
        group: navGroup,
        title: t('appHeader.explore'),
        subtitle: t('commandPalette.exploreSubtitle', {
          defaultValue: 'Browse community mods catalog',
        }) as string,
        keywords: 'explore browse catalog mods explorar',
        icon: faList,
        onSelect: () => {
          setOpen(false);
          navigate('/mods-browser');
        },
      },
      {
        id: 'nav:settings',
        group: navGroup,
        title: t('appHeader.settings'),
        subtitle: t('commandPalette.settingsSubtitle', {
          defaultValue: 'Appearance, Phoenix Backup & Windhawk settings',
        }) as string,
        keywords: 'settings configuracoes backup restore appearance theme',
        icon: faCog,
        onSelect: () => {
          setOpen(false);
          navigate('/settings');
        },
      },
      {
        id: 'nav:about',
        group: navGroup,
        title: t('appHeader.about'),
        subtitle: 'Windhawk Phoenix',
        keywords: 'about sobre version windhawk phoenix',
        icon: faInfo,
        onSelect: () => {
          setOpen(false);
          navigate('/about');
        },
      },
      {
        id: 'action:safe-pause',
        group: navGroup,
        title: safePause
          ? (t('home.safePause.restoreButton', {
              count: safePause.previouslyEnabledModIds.length,
              defaultValue: `Restore (${safePause.previouslyEnabledModIds.length}) paused mods`,
            }) as string)
          : (t('commandPalette.pauseAllMods', {
              defaultValue: 'Pause all active mods (Safe Pause)',
            }) as string),
        subtitle: t('home.safePause.pauseTooltip', {
          defaultValue: 'Temporarily pause or restore all running mods',
        }) as string,
        keywords: 'safe mode pause all disable restore mods modo seguro pausar',
        icon: safePause ? faPlay : faPause,
        onSelect: () => {
          void (async () => {
            if (safePause) {
              await applyEnabledModSet(
                new Set(safePause.previouslyEnabledModIds),
                installedMods,
                enableMod
              );
              setSafePause(null);
            } else {
              const runningIds = collectRunningModIds(installedMods);
              if (runningIds.length > 0) {
                await applyEnabledModSet(new Set(), installedMods, enableMod);
                setSafePause({
                  pausedAt: new Date().toISOString(),
                  previouslyEnabledModIds: runningIds,
                });
              }
            }
            setOpen(false);
          })();
        },
      },
      {
        id: 'action:toggle-density',
        group: navGroup,
        title:
          density === 'compact'
            ? (t('commandPalette.switchComfortable', {
                defaultValue: 'Switch to Comfortable density',
              }) as string)
            : (t('commandPalette.switchCompact', {
                defaultValue: 'Switch to Compact density',
              }) as string),
        subtitle: t('settings.appearance.density.label', {
          defaultValue: 'Interface density',
        }) as string,
        keywords: 'density compact comfortable layout compacto confortavel',
        icon: density === 'compact' ? faExpand : faCompress,
        onSelect: () => {
          setDensity(density === 'compact' ? 'comfortable' : 'compact');
          setOpen(false);
        },
      },
    ];

    const themeItems: PaletteItem[] = THEME_PRESET_LIST.map((preset) => {
      const label = t(preset.labelKey, {
        defaultValue: preset.defaultLabel,
      }) as string;
      const desc = t(preset.descriptionKey, {
        defaultValue: preset.defaultDescription,
      }) as string;
      return {
        id: `theme:${preset.id}`,
        group: themesGroup,
        title: label,
        subtitle:
          activePreset.id === preset.id
            ? `${desc} (${t('commandPalette.active', { defaultValue: 'Active' })})`
            : desc,
        keywords: `theme tema preset ${label} ${preset.id}`.toLowerCase(),
        icon: faPalette,
        activeDot: activePreset.id === preset.id,
        onSelect: () => {
          setPreset(preset.id);
          setOpen(false);
        },
      };
    });

    return [...modItems, ...profileItems, ...navItems, ...themeItems];
  }, [
    installedMods,
    profiles,
    safePause,
    density,
    activePreset.id,
    t,
    navigate,
    handleToggleMod,
    enableMod,
    selectActiveProfile,
    setSafePause,
    setDensity,
    setPreset,
    message,
  ]);

  const filteredItems = useMemo(() => {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 0);
    if (terms.length === 0) {
      return allItems;
    }
    return allItems.filter((item) =>
      terms.every((term) => item.keywords.includes(term))
    );
  }, [allItems, query]);

  const safeSelectedIndex =
    filteredItems.length === 0
      ? 0
      : Math.min(selectedIndex, filteredItems.length - 1);

  const groupedItems = useMemo(() => {
    const groups: { name: string; items: { item: PaletteItem; flatIndex: number }[] }[] = [];
    const byName = new Map<string, { item: PaletteItem; flatIndex: number }[]>();
    filteredItems.forEach((item, flatIndex) => {
      let bucket = byName.get(item.group);
      if (!bucket) {
        bucket = [];
        byName.set(item.group, bucket);
        groups.push({ name: item.group, items: bucket });
      }
      bucket.push({ item, flatIndex });
    });
    return groups;
  }, [filteredItems]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setSelectedIndex(
          (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredItems[safeSelectedIndex];
      target?.onSelect();
    }
  };

  return (
    <PaletteModal
      open={open}
      onCancel={() => setOpen(false)}
      footer={null}
      closable={false}
      width={600}
      centered={false}
      style={{ top: 72 }}
      destroyOnHidden
    >
      <div data-testid="command-palette" onKeyDown={handleKeyDown}>
        <SearchRow>
          <FontAwesomeIcon
            icon={faSearch}
            style={{ color: 'var(--whui-text-muted)' }}
          />
          <PaletteInput
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              t('commandPalette.placeholder', {
                defaultValue:
                  'Search mods, switch themes, apply profiles, or run commands...',
              }) as string
            }
            data-testid="command-palette-input"
          />
          <EscBadge>ESC</EscBadge>
        </SearchRow>

        <ResultsList>
          {groupedItems.length === 0 ? (
            <EmptyResult>
              {t('commandPalette.noResults', {
                defaultValue: 'No matching commands or mods.',
              })}
            </EmptyResult>
          ) : (
            groupedItems.map((group) => (
              <div key={group.name}>
                <GroupHeading>{group.name}</GroupHeading>
                {group.items.map(({ item, flatIndex }) => (
                  <CommandRow
                    key={item.id}
                    $selected={flatIndex === safeSelectedIndex}
                    data-testid={`command-item-${item.id}`}
                    onMouseEnter={() => setSelectedIndex(flatIndex)}
                    onClick={item.onSelect}
                  >
                    <CommandIcon $activeDot={item.activeDot}>
                      <FontAwesomeIcon icon={item.icon} />
                    </CommandIcon>
                    <CommandMeta>
                      <CommandTitle>{item.title}</CommandTitle>
                      {item.subtitle && (
                        <CommandSubtitle>{item.subtitle}</CommandSubtitle>
                      )}
                    </CommandMeta>
                    {item.secondaryActions && (
                      <InlineActions onClick={(e) => e.stopPropagation()}>
                        {item.secondaryActions.map((act) => (
                          <MiniActionButton
                            key={act.label}
                            type="button"
                            $active={act.active}
                            onClick={act.onClick}
                          >
                            <FontAwesomeIcon icon={act.icon} />
                            <span>{act.label}</span>
                          </MiniActionButton>
                        ))}
                      </InlineActions>
                    )}
                  </CommandRow>
                ))}
              </div>
            ))
          )}
        </ResultsList>

        <FooterHint>
          <span>
            {t('commandPalette.footerNav', {
              defaultValue: '↑↓ Navigate · Enter Select · Esc Close',
            })}
          </span>
          <span>Windhawk Phoenix</span>
        </FooterHint>
      </div>
    </PaletteModal>
  );
}
