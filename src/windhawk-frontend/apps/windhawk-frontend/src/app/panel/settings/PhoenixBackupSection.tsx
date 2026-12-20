import { useTheme } from '@app/theme';
import {
  parseThemePayload,
  type PortableThemePayload,
} from '@app/themePresets';
import { useEnableMod, useGetInstalledMods } from '@app/webviewIPC';
import {
  faCheckCircle,
  faDownload,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Alert, App, Button, Input, Modal, Space } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import {
  getCurrentFavoritesState,
  replaceAllFavorites,
} from '../mods-browser/useModFavorites';
import {
  applyEnabledModSet,
  collectRunningModIds,
  getProfilesSnapshot,
  type ModProfile,
  replaceAllModProfiles,
} from '../mods-browser/useModProfiles';

export interface PhoenixBackupSnapshot {
  schema: 'windhawk-phoenix-backup-v1';
  exportedAt: string;
  appearance: PortableThemePayload;
  favorites: string[];
  pinFavoritesToTop: boolean;
  profiles: ModProfile[];
  activeProfileId: string | null;
  enabledModIds: string[];
}

const ModalStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

const PreviewSummary = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--whui-border);
  background: var(--whui-chip-bg);
  font-size: 12px;
`;

function parsePhoenixBackup(raw: string): PhoenixBackupSnapshot | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    if (obj['schema'] !== 'windhawk-phoenix-backup-v1') {
      return null;
    }
    const appearance = parseThemePayload(JSON.stringify(obj['appearance'] ?? {}));
    if (!appearance) {
      return null;
    }
    const favorites = Array.isArray(obj['favorites'])
      ? obj['favorites'].filter((x): x is string => typeof x === 'string')
      : [];
    const pinFavoritesToTop =
      typeof obj['pinFavoritesToTop'] === 'boolean'
        ? obj['pinFavoritesToTop']
        : true;
    const profiles = Array.isArray(obj['profiles'])
      ? (obj['profiles'] as unknown[]).filter(
          (p): p is ModProfile =>
            !!p &&
            typeof p === 'object' &&
            typeof (p as ModProfile).id === 'string' &&
            typeof (p as ModProfile).name === 'string' &&
            Array.isArray((p as ModProfile).enabledModIds) &&
            typeof (p as ModProfile).updatedAt === 'string'
        )
      : [];
    const activeProfileId =
      typeof obj['activeProfileId'] === 'string' ? obj['activeProfileId'] : null;
    const enabledModIds = Array.isArray(obj['enabledModIds'])
      ? obj['enabledModIds'].filter((x): x is string => typeof x === 'string')
      : [];

    return {
      schema: 'windhawk-phoenix-backup-v1',
      exportedAt:
        typeof obj['exportedAt'] === 'string'
          ? obj['exportedAt']
          : new Date().toISOString(),
      appearance,
      favorites,
      pinFavoritesToTop,
      profiles,
      activeProfileId,
      enabledModIds,
    };
  } catch {
    return null;
  }
}

export function PhoenixBackupSection() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { exportThemeJson, applyThemePayload } = useTheme();
  const { getInstalledMods } = useGetInstalledMods();
  const { enableMod } = useEnableMod();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const parsedPreview = importText.trim()
    ? parsePhoenixBackup(importText)
    : null;

  const handleExport = async () => {
    setExporting(true);
    try {
      const modsResult = await getInstalledMods({});
      const enabledModIds =
        modsResult.status === 'reply'
          ? collectRunningModIds(modsResult.data.installedMods)
          : [];
      const favState = getCurrentFavoritesState();
      const profileState = getProfilesSnapshot();
      const appearance = parseThemePayload(exportThemeJson());
      if (!appearance) {
        return;
      }

      const snapshot: PhoenixBackupSnapshot = {
        schema: 'windhawk-phoenix-backup-v1',
        exportedAt: new Date().toISOString(),
        appearance,
        favorites: favState.favorites,
        pinFavoritesToTop: favState.pinFavoritesToTop,
        profiles: profileState.profiles,
        activeProfileId: profileState.activeProfileId,
        enabledModIds,
      };

      const json = JSON.stringify(snapshot, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `windhawk-phoenix-backup-${dateStr}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);

      void message.success(
        t('settings.phoenixBackup.exported', {
          profiles: snapshot.profiles.length,
          favorites: snapshot.favorites.length,
          mods: snapshot.enabledModIds.length,
          defaultValue: `Phoenix backup exported (${snapshot.favorites.length} favorites, ${snapshot.profiles.length} profiles, ${snapshot.enabledModIds.length} active mods).`,
        })
      );
    } finally {
      setExporting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (!parsedPreview) {
      void message.error(
        t('settings.phoenixBackup.invalidFile', {
          defaultValue: 'Invalid Windhawk Phoenix backup JSON.',
        })
      );
      return;
    }
    setImporting(true);
    try {
      applyThemePayload(parsedPreview.appearance);
      replaceAllFavorites(
        parsedPreview.favorites,
        parsedPreview.pinFavoritesToTop
      );
      replaceAllModProfiles(
        parsedPreview.profiles,
        parsedPreview.activeProfileId
      );

      let syncedModsCount = 0;
      if (parsedPreview.enabledModIds.length > 0) {
        const modsResult = await getInstalledMods({});
        if (modsResult.status === 'reply') {
          const applied = await applyEnabledModSet(
            new Set(parsedPreview.enabledModIds),
            modsResult.data.installedMods,
            enableMod
          );
          syncedModsCount = applied.enabledCount + applied.disabledCount;
        }
      }

      setImportModalOpen(false);
      setImportText('');
      void message.success(
        t('settings.phoenixBackup.imported', {
          profiles: parsedPreview.profiles.length,
          favorites: parsedPreview.favorites.length,
          changed: syncedModsCount,
          defaultValue: `Phoenix backup restored (${parsedPreview.favorites.length} favorites, ${parsedPreview.profiles.length} profiles, ${syncedModsCount} mod states synced).`,
        })
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div data-testid="phoenix-backup-section">
      <Space wrap>
        <Button
          icon={<FontAwesomeIcon icon={faDownload} />}
          loading={exporting}
          data-testid="phoenix-backup-export"
          onClick={() => {
            void handleExport();
          }}
        >
          {t('settings.phoenixBackup.exportButton', {
            defaultValue: 'Export Phoenix JSON',
          })}
        </Button>
        <Button
          icon={<FontAwesomeIcon icon={faUpload} />}
          data-testid="phoenix-backup-import"
          onClick={() => setImportModalOpen(true)}
        >
          {t('settings.phoenixBackup.importButton', {
            defaultValue: 'Restore Phoenix JSON',
          })}
        </Button>
      </Space>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Modal
        open={importModalOpen}
        title={t('settings.phoenixBackup.modalTitle', {
          defaultValue: 'Restore Windhawk Phoenix Snapshot',
        })}
        okText={t('settings.phoenixBackup.restoreConfirm', {
          defaultValue: 'Restore backup',
        })}
        cancelText={t('general.actions.cancel')}
        okButtonProps={{ disabled: !parsedPreview, loading: importing }}
        onOk={() => {
          void handleConfirmImport();
        }}
        onCancel={() => setImportModalOpen(false)}
        destroyOnHidden
      >
        <ModalStack>
          <div>
            <Button
              icon={<FontAwesomeIcon icon={faUpload} />}
              onClick={() => fileInputRef.current?.click()}
            >
              {t('settings.phoenixBackup.chooseFile', {
                defaultValue: 'Choose .json backup file...',
              })}
            </Button>
          </div>
          <Input.TextArea
            rows={7}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={
              t('settings.phoenixBackup.pastePlaceholder', {
                defaultValue:
                  'Or paste the contents of a windhawk-phoenix-backup-*.json file here...',
              }) as string
            }
            style={{ fontFamily: 'monospace', fontSize: 12 }}
            data-testid="phoenix-backup-textarea"
          />
          {importText.trim().length > 0 && !parsedPreview && (
            <Alert
              type="error"
              showIcon
              title={t('settings.phoenixBackup.invalidFile', {
                defaultValue: 'Invalid Windhawk Phoenix backup JSON.',
              })}
            />
          )}
          {parsedPreview && (
            <>
              <Alert
                type="success"
                showIcon
                icon={<FontAwesomeIcon icon={faCheckCircle} />}
                title={t('settings.phoenixBackup.validPreview', {
                  defaultValue: 'Valid Phoenix backup ready to restore',
                })}
              />
              <PreviewSummary>
                <div>
                  <strong>Theme:</strong> {parsedPreview.appearance.darkPreset} (
                  {parsedPreview.appearance.accentColor})
                </div>
                <div>
                  <strong>Density:</strong> {parsedPreview.appearance.density}
                </div>
                <div>
                  <strong>Favorites:</strong> {parsedPreview.favorites.length}
                </div>
                <div>
                  <strong>Profiles:</strong> {parsedPreview.profiles.length}
                </div>
              </PreviewSummary>
            </>
          )}
        </ModalStack>
      </Modal>
    </div>
  );
}
