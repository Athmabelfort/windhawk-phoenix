import { AppUISettingsContext } from '@app/appUISettings';
import { getDisplayModId, isLocalModId } from '@app/utils';
import {
  faBug,
  faCheckCircle,
  faExclamationTriangle,
  faGlobe,
  faHeartPulse,
  faShieldHalved,
  faSliders,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Alert, Button, Drawer, Segmented, Switch, Tag, Tooltip } from 'antd';
import { useContext, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { type InstalledModEntry } from '../shared/installedMod';
import { modIsRunning } from '../shared/nukedMod';
import { modHasUpdateOnOffer } from '../shared/updateOffer';

const HealthTriggerPill = styled.button<{ $hasAttention: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid
    ${({ $hasAttention }) =>
      $hasAttention ? 'rgba(245, 158, 11, 0.4)' : 'var(--whui-border)'};
  background: ${({ $hasAttention }) =>
    $hasAttention ? 'rgba(245, 158, 11, 0.12)' : 'var(--whui-chip-bg)'};
  color: ${({ $hasAttention }) =>
    $hasAttention ? 'var(--whui-warning)' : 'var(--whui-text-secondary)'};
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    color: var(--whui-text);
    border-color: var(--whui-border-hover);
    background: var(--whui-hover-bg);
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
`;

const MetricCard = styled.div<{ $tone?: 'ok' | 'warn' | 'info' }>`
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--whui-card-border);
  background: var(--whui-card-background-color);
  display: flex;
  flex-direction: column;
  gap: 4px;

  ${({ $tone }) =>
    $tone === 'warn' &&
    css`
      border-color: rgba(245, 158, 11, 0.35);
    `}
`;

const MetricValue = styled.div`
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--whui-text);
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: var(--whui-text-secondary);
`;

const FilterBar = styled.div`
  margin-bottom: 14px;
`;

const ModHealthList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ModHealthRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--whui-card-border);
  background: var(--whui-card-background-color);
`;

const ModHealthInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ModTitleButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--whui-text);
  font-size: 13px;
  font-weight: 600;
  text-align: start;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    color: var(--whui-link);
  }
`;

const TagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

const RowActions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
`;

type HealthFilter = 'all' | 'attention' | 'global' | 'active';

interface ModHealthEntry {
  modId: string;
  name: string;
  running: boolean;
  notCompiled: boolean;
  nuked: boolean;
  hasUpdate: boolean;
  isGlobalHook: boolean;
  hasLogging: boolean;
  isLocal: boolean;
  needsAttention: boolean;
  targetProcesses: string[];
}

export interface ModHealthDrawerProps {
  installedMods: Record<string, InstalledModEntry>;
  enableMod: (args: { modId: string; enable: boolean }) => Promise<unknown>;
}

export function ModHealthDrawer({
  installedMods,
  enableMod,
}: ModHealthDrawerProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { loggingEnabled } = useContext(AppUISettingsContext);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<HealthFilter>('all');

  const entries = useMemo<ModHealthEntry[]>(() => {
    return Object.entries(installedMods)
      .map(([modId, mod]) => {
        const running = modIsRunning(mod.config);
        const notCompiled = !mod.config;
        const nuked = !!mod.config?.nuked;
        const hasUpdate = modHasUpdateOnOffer(modId, mod);
        const targetProcesses = mod.metadata?.include ?? [];
        const isGlobalHook = targetProcesses.some((p) => p.trim() === '*');
        const hasLogging = !!(
          mod.config?.loggingEnabled || mod.config?.debugLoggingEnabled
        );
        const isLocal = isLocalModId(modId);
        const needsAttention =
          notCompiled || nuked || hasLogging || (running && isGlobalHook);

        return {
          modId,
          name: mod.metadata?.name || getDisplayModId(modId),
          running,
          notCompiled,
          nuked,
          hasUpdate,
          isGlobalHook,
          hasLogging,
          isLocal,
          needsAttention,
          targetProcesses,
        };
      })
      .sort((a, b) => {
        if (a.needsAttention !== b.needsAttention) {
          return a.needsAttention ? -1 : 1;
        }
        if (a.running !== b.running) {
          return a.running ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
  }, [installedMods]);

  const metrics = useMemo(() => {
    const active = entries.filter((e) => e.running).length;
    const globalActive = entries.filter((e) => e.running && e.isGlobalHook).length;
    const alerts = entries.filter(
      (e) => e.notCompiled || e.nuked || e.hasLogging
    ).length;
    const updates = entries.filter((e) => e.hasUpdate).length;
    return { active, globalActive, alerts, updates };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    switch (filter) {
      case 'attention':
        return entries.filter((e) => e.needsAttention);
      case 'global':
        return entries.filter((e) => e.isGlobalHook);
      case 'active':
        return entries.filter((e) => e.running);
      default:
        return entries;
    }
  }, [entries, filter]);

  const hasAttention = metrics.alerts > 0 || !!loggingEnabled;

  return (
    <>
      <Tooltip
        title={t('home.health.buttonTooltip', {
          defaultValue: 'Inspect mod health, global hooks, and engine diagnostics',
        })}
      >
        <HealthTriggerPill
          type="button"
          $hasAttention={hasAttention}
          data-testid="mod-health-trigger"
          onClick={() => setOpen(true)}
        >
          <FontAwesomeIcon icon={faHeartPulse} />
          <span>
            {t('home.health.button', { defaultValue: 'Health' })}
          </span>
        </HealthTriggerPill>
      </Tooltip>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        size={560}
        title={
          <span>
            <FontAwesomeIcon
              icon={faHeartPulse}
              style={{ marginInlineEnd: 8, color: 'var(--whui-primary)' }}
            />
            {t('home.health.drawerTitle', {
              defaultValue: 'Mod Health & Engine Diagnostics',
            })}
          </span>
        }
        destroyOnHidden
      >
        <div data-testid="mod-health-drawer">
          <MetricsGrid>
            <MetricCard $tone="ok">
              <MetricValue>
                {metrics.active} / {entries.length}
              </MetricValue>
              <MetricLabel>
                {t('home.health.metrics.running', {
                  defaultValue: 'Running mods',
                })}
              </MetricLabel>
            </MetricCard>
            <MetricCard $tone={metrics.globalActive > 0 ? 'warn' : 'info'}>
              <MetricValue>{metrics.globalActive}</MetricValue>
              <MetricLabel>
                {t('home.health.metrics.globalHooks', {
                  defaultValue: 'Active global-process hooks (*)',
                })}
              </MetricLabel>
            </MetricCard>
            <MetricCard $tone={metrics.alerts > 0 ? 'warn' : 'ok'}>
              <MetricValue>{metrics.alerts}</MetricValue>
              <MetricLabel>
                {t('home.health.metrics.alerts', {
                  defaultValue: 'Uncompiled, blocked, or logging mods',
                })}
              </MetricLabel>
            </MetricCard>
            <MetricCard $tone="info">
              <MetricValue>{metrics.updates}</MetricValue>
              <MetricLabel>
                {t('home.health.metrics.updates', {
                  defaultValue: 'Mods with updates available',
                })}
              </MetricLabel>
            </MetricCard>
          </MetricsGrid>

          <Alert
            type="info"
            showIcon
            icon={<FontAwesomeIcon icon={faShieldHalved} />}
            style={{ marginBottom: 16 }}
            title={t('home.health.sehBannerTitle', {
              defaultValue: 'Phoenix Engine SEH Protection Active',
            })}
            description={t('home.health.sehBannerDesc', {
              defaultValue:
                'Windhawk Phoenix isolates mod callbacks with SEH recovery, rolls back failed hooks, and logs slow initializations (>500 ms) to Debug Logs.',
            })}
          />

          <FilterBar>
            <Segmented
              block
              size="small"
              value={filter}
              onChange={(val) => setFilter(val as HealthFilter)}
              options={[
                {
                  label: `${t('home.quickFilters.all', { defaultValue: 'All' })} (${entries.length})`,
                  value: 'all',
                },
                {
                  label: `${t('home.health.filters.attention', { defaultValue: 'Attention' })} (${entries.filter((e) => e.needsAttention).length})`,
                  value: 'attention',
                },
                {
                  label: `${t('home.health.filters.global', { defaultValue: 'Global *' })} (${entries.filter((e) => e.isGlobalHook).length})`,
                  value: 'global',
                },
                {
                  label: `${t('home.quickFilters.active', { defaultValue: 'Active' })} (${metrics.active})`,
                  value: 'active',
                },
              ]}
            />
          </FilterBar>

          <ModHealthList>
            {filteredEntries.map((entry) => (
              <ModHealthRow key={entry.modId} data-testid="mod-health-row">
                <ModHealthInfo>
                  <ModTitleButton
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(`/mods/local/${entry.modId}`);
                    }}
                  >
                    {entry.name}
                  </ModTitleButton>
                  <TagsRow>
                    {entry.running ? (
                      <Tag
                        color="success"
                        icon={<FontAwesomeIcon icon={faCheckCircle} />}
                      >
                        {t('home.quickFilters.active', { defaultValue: 'Active' })}
                      </Tag>
                    ) : (
                      <Tag>
                        {t('home.quickFilters.disabled', {
                          defaultValue: 'Disabled',
                        })}
                      </Tag>
                    )}
                    {entry.isGlobalHook && (
                      <Tag
                        color="warning"
                        icon={<FontAwesomeIcon icon={faGlobe} />}
                      >
                        {t('home.health.tags.globalHook', {
                          defaultValue: 'All processes (*)',
                        })}
                      </Tag>
                    )}
                    {entry.notCompiled && (
                      <Tag
                        color="error"
                        icon={<FontAwesomeIcon icon={faExclamationTriangle} />}
                      >
                        {t('mod.notCompiled')}
                      </Tag>
                    )}
                    {entry.nuked && (
                      <Tag color="error">{t('mod.nuked.badge')}</Tag>
                    )}
                    {entry.hasLogging && (
                      <Tag
                        color="gold"
                        icon={<FontAwesomeIcon icon={faBug} />}
                      >
                        {t('home.health.tags.logging', {
                          defaultValue: 'Debug logging',
                        })}
                      </Tag>
                    )}
                    {entry.hasUpdate && (
                      <Tag color="processing">{t('mod.updateAvailable')}</Tag>
                    )}
                  </TagsRow>
                </ModHealthInfo>

                <RowActions>
                  <Tooltip
                    title={t('mod.quickSettings', {
                      defaultValue: 'Mod settings',
                    })}
                  >
                    <Button
                      size="small"
                      type="text"
                      icon={<FontAwesomeIcon icon={faSliders} />}
                      onClick={() => {
                        setOpen(false);
                        navigate(`/mods/local/${entry.modId}?tab=settings`);
                      }}
                    />
                  </Tooltip>
                  <Switch
                    size="small"
                    checked={entry.running}
                    disabled={entry.notCompiled || entry.nuked}
                    onChange={(checked) => {
                      void enableMod({ modId: entry.modId, enable: checked });
                    }}
                  />
                </RowActions>
              </ModHealthRow>
            ))}
          </ModHealthList>
        </div>
      </Drawer>
    </>
  );
}
