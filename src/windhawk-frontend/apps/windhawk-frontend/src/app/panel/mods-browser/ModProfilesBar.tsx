import {
  faCheck,
  faLayerGroup,
  faPause,
  faPlay,
  faPlus,
  faRotate,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { App, Button, Input, Modal, Popover, Tooltip } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';
import { type InstalledModEntry } from '../shared/installedMod';
import {
  applyEnabledModSet,
  collectRunningModIds,
  type ModProfile,
  useModProfiles,
} from './useModProfiles';

const ControlsRow = styled.div`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
`;

const PillActionButton = styled.button<{
  $accent?: boolean;
  $warning?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid var(--whui-border);
  background: var(--whui-chip-bg);
  color: var(--whui-text-secondary);
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover:not(:disabled) {
    color: var(--whui-text);
    border-color: var(--whui-border-hover);
    background: var(--whui-hover-bg);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  ${({ $accent }) =>
    $accent &&
    css`
      border-color: var(--whui-accent-border);
      background: var(--whui-accent-soft);
      color: var(--whui-text);
    `}

  ${({ $warning }) =>
    $warning &&
    css`
      border-color: rgba(245, 158, 11, 0.45);
      background: rgba(245, 158, 11, 0.16);
      color: var(--whui-warning);
    `}
`;

const PopoverBody = styled.div`
  width: 280px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const PopoverHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: var(--whui-text-secondary);
`;

const ProfileList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
`;

const ProfileItem = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid
    ${({ $active }) =>
      $active ? 'var(--whui-accent-border)' : 'var(--whui-border)'};
  background: ${({ $active }) =>
    $active ? 'var(--whui-accent-soft)' : 'var(--whui-card-background-color)'};
`;

const ProfileMainButton = styled.button`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--whui-text);
  cursor: pointer;
  text-align: start;
`;

const ProfileName = styled.span`
  font-size: 13px;
  font-weight: 600;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ProfileMeta = styled.span`
  font-size: 11px;
  color: var(--whui-text-muted);
`;

const EmptyHint = styled.div`
  font-size: 12px;
  color: var(--whui-text-muted);
  padding: 6px 2px;
`;

const SuggestionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
`;

const SuggestionChip = styled.button`
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid var(--whui-border);
  background: var(--whui-chip-bg);
  color: var(--whui-text-secondary);
  font-size: 12px;
  cursor: pointer;

  &:hover {
    color: var(--whui-text);
    border-color: var(--whui-primary);
  }
`;

export interface ModProfilesBarProps {
  installedMods: Record<string, InstalledModEntry>;
  enableMod: (args: { modId: string; enable: boolean }) => Promise<unknown>;
  activeCount: number;
}

const SUGGESTED_PROFILE_NAMES = ['Work', 'Gaming', 'Minimal', 'Default'];

export function ModProfilesBar({
  installedMods,
  enableMod,
  activeCount,
}: ModProfilesBarProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const {
    profiles,
    activeProfileId,
    safePause,
    createProfile,
    updateProfile,
    removeProfile,
    selectActiveProfile,
    setSafePause,
  } = useModProfiles();

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [busy, setBusy] = useState(false);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;

  const handleApplyProfile = async (profile: ModProfile) => {
    setBusy(true);
    try {
      const result = await applyEnabledModSet(
        new Set(profile.enabledModIds),
        installedMods,
        enableMod
      );
      selectActiveProfile(profile.id);
      if (safePause) {
        setSafePause(null);
      }
      setPopoverOpen(false);
      void message.success(
        t('home.profiles.applied', {
          name: profile.name,
          enabled: result.enabledCount,
          disabled: result.disabledCount,
          defaultValue: `Profile "${profile.name}" applied (${result.enabledCount} enabled, ${result.disabledCount} disabled).`,
        })
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNewProfile = () => {
    const trimmed = newProfileName.trim();
    if (!trimmed) {
      return;
    }
    const runningIds = collectRunningModIds(installedMods);
    const created = createProfile(trimmed, runningIds);
    setNewProfileName('');
    setCreateModalOpen(false);
    setPopoverOpen(false);
    void message.success(
      t('home.profiles.saved', {
        name: created.name,
        count: runningIds.length,
        defaultValue: `Saved profile "${created.name}" (${runningIds.length} active mods).`,
      })
    );
  };

  const handleOverwriteProfile = (profile: ModProfile) => {
    const runningIds = collectRunningModIds(installedMods);
    updateProfile(profile.id, runningIds);
    void message.success(
      t('home.profiles.updated', {
        name: profile.name,
        count: runningIds.length,
        defaultValue: `Updated "${profile.name}" with ${runningIds.length} active mods.`,
      })
    );
  };

  const handleToggleSafePause = async () => {
    setBusy(true);
    try {
      if (safePause) {
        const result = await applyEnabledModSet(
          new Set(safePause.previouslyEnabledModIds),
          installedMods,
          enableMod
        );
        setSafePause(null);
        void message.success(
          t('home.safePause.restored', {
            count: result.enabledCount,
            defaultValue: `Restored ${result.enabledCount} paused mods.`,
          })
        );
      } else {
        const runningIds = collectRunningModIds(installedMods);
        if (runningIds.length === 0) {
          void message.info(
            t('home.safePause.noneActive', {
              defaultValue: 'No active mods to pause.',
            })
          );
          return;
        }
        await applyEnabledModSet(new Set(), installedMods, enableMod);
        setSafePause({
          pausedAt: new Date().toISOString(),
          previouslyEnabledModIds: runningIds,
        });
        void message.warning(
          t('home.safePause.paused', {
            count: runningIds.length,
            defaultValue: `Paused ${runningIds.length} active mods (Safe Pause).`,
          })
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const popoverContent = (
    <PopoverBody data-testid="mod-profiles-popover">
      <PopoverHeader>
        <span>
          {t('home.profiles.title', { defaultValue: 'Mod Profiles' })}
        </span>
        <span>{profiles.length}</span>
      </PopoverHeader>
      {profiles.length === 0 ? (
        <EmptyHint>
          {t('home.profiles.empty', {
            defaultValue:
              'Save your currently active mods as reusable profiles (e.g., Work, Gaming, Minimal).',
          })}
        </EmptyHint>
      ) : (
        <ProfileList>
          {profiles.map((profile) => {
            const isActive = profile.id === activeProfileId;
            return (
              <ProfileItem
                key={profile.id}
                $active={isActive}
                data-testid={`mod-profile-item-${profile.name}`}
              >
                <ProfileMainButton
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void handleApplyProfile(profile);
                  }}
                >
                  <ProfileName>
                    {isActive && (
                      <FontAwesomeIcon
                        icon={faCheck}
                        style={{
                          marginInlineEnd: 6,
                          color: 'var(--whui-primary)',
                          fontSize: 11,
                        }}
                      />
                    )}
                    {profile.name}
                  </ProfileName>
                  <ProfileMeta>
                    {t('home.profiles.modCount', {
                      count: profile.enabledModIds.length,
                      defaultValue: `${profile.enabledModIds.length} active mods`,
                    })}
                  </ProfileMeta>
                </ProfileMainButton>
                <Tooltip
                  title={t('home.profiles.overwriteTooltip', {
                    defaultValue: 'Update with current active mods',
                  })}
                >
                  <Button
                    type="text"
                    size="small"
                    icon={<FontAwesomeIcon icon={faRotate} />}
                    onClick={() => handleOverwriteProfile(profile)}
                  />
                </Tooltip>
                <Tooltip
                  title={t('home.profiles.deleteTooltip', {
                    defaultValue: 'Delete profile',
                  })}
                >
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<FontAwesomeIcon icon={faTrash} />}
                    onClick={() => removeProfile(profile.id)}
                  />
                </Tooltip>
              </ProfileItem>
            );
          })}
        </ProfileList>
      )}
      <Button
        type="primary"
        size="small"
        block
        icon={<FontAwesomeIcon icon={faPlus} />}
        data-testid="mod-profiles-create-button"
        onClick={() => {
          setPopoverOpen(false);
          setCreateModalOpen(true);
        }}
      >
        {t('home.profiles.saveCurrent', {
          defaultValue: 'Save current setup as profile',
        })}
      </Button>
    </PopoverBody>
  );

  return (
    <ControlsRow>
      <Popover
        trigger={['click']}
        placement="bottomRight"
        open={popoverOpen}
        onOpenChange={setPopoverOpen}
        content={popoverContent}
      >
        <PillActionButton
          type="button"
          $accent={!!activeProfile}
          data-testid="mod-profiles-trigger"
        >
          <FontAwesomeIcon icon={faLayerGroup} />
          <span>
            {activeProfile
              ? activeProfile.name
              : t('home.profiles.button', { defaultValue: 'Profiles' })}
          </span>
        </PillActionButton>
      </Popover>

      <Tooltip
        title={
          safePause
            ? t('home.safePause.restoreTooltip', {
                count: safePause.previouslyEnabledModIds.length,
                defaultValue: `Restore ${safePause.previouslyEnabledModIds.length} mods paused earlier`,
              })
            : t('home.safePause.pauseTooltip', {
                defaultValue:
                  'Temporarily disable all active mods and remember them for 1-click restore',
              })
        }
      >
        <PillActionButton
          type="button"
          disabled={busy || (!safePause && activeCount === 0)}
          $warning={!!safePause}
          data-testid="safe-pause-toggle"
          onClick={() => {
            void handleToggleSafePause();
          }}
        >
          <FontAwesomeIcon icon={safePause ? faPlay : faPause} />
          <span>
            {safePause
              ? t('home.safePause.restoreButton', {
                  count: safePause.previouslyEnabledModIds.length,
                  defaultValue: `Restore (${safePause.previouslyEnabledModIds.length})`,
                })
              : t('home.safePause.pauseButton', {
                  defaultValue: 'Pause all',
                })}
          </span>
        </PillActionButton>
      </Tooltip>

      <Modal
        open={createModalOpen}
        title={t('home.profiles.createModalTitle', {
          defaultValue: 'Save Mod Profile',
        })}
        okText={t('home.profiles.saveButton', { defaultValue: 'Save profile' })}
        cancelText={t('general.actions.cancel')}
        okButtonProps={{ disabled: newProfileName.trim().length === 0 }}
        onOk={handleSaveNewProfile}
        onCancel={() => setCreateModalOpen(false)}
        destroyOnHidden
      >
        <Input
          autoFocus
          value={newProfileName}
          onChange={(e) => setNewProfileName(e.target.value)}
          onPressEnter={handleSaveNewProfile}
          placeholder={
            t('home.profiles.namePlaceholder', {
              defaultValue: 'Profile name (e.g. Work, Gaming, Minimal)',
            }) as string
          }
          data-testid="mod-profiles-name-input"
        />
        <SuggestionRow>
          {SUGGESTED_PROFILE_NAMES.map((suggested) => (
            <SuggestionChip
              key={suggested}
              type="button"
              onClick={() => setNewProfileName(suggested)}
            >
              {suggested}
            </SuggestionChip>
          ))}
        </SuggestionRow>
      </Modal>
    </ControlsRow>
  );
}
