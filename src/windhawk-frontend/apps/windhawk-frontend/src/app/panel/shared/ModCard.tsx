import {
  faComment,
  faSliders,
  faStar,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Divider,
  Rate,
  Switch,
  Tooltip,
} from 'antd';
import { useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';
import EllipsisText from '@app/components/EllipsisText';
import { PopconfirmModal } from '@app/components/InputWithContextMenu';
import { formatCompactCount } from '@app/utils';
import {
  type ModMetadata,
  type RepositoryDetails,
} from '@app/webviewIPCMessages';
import ButtonLink from './ButtonLink';
import ModReviewsPopover from './reviews/ModReviewsPopover';
import { ExternalModIcon, LocalModIcon } from './ModKindIcon';
import ModMetadataLine from './ModMetadataLine';
import { catalogNukedReason } from './nukedMod';
import NukedReason from './NukedReason';
import ModSelectBox, {
  modSelectBoxReach,
  modSelectBoxRevealed,
} from './ModSelectBox';

const ModCardRibbon = styled(Badge.Ribbon)<{ $hidden: boolean }>`
  ${({ $hidden }) =>
    $hidden &&
    css`
      display: none;
    `}
`;

const ModCardWrapperInner = styled(Card)<{
  $statusActive?: boolean;
  $hasSwitch?: boolean;
}>`
  // Fill whole height and stick buttons to the bottom.
  height: 100%;
  background: var(--whui-card-bg);
  backdrop-filter: blur(var(--whui-surface-blur));
  -webkit-backdrop-filter: blur(var(--whui-surface-blur));
  border: 1px solid var(--whui-card-border);
  border-radius: var(--whui-radius-lg);
  box-shadow: var(--whui-card-shadow);
  transition: transform 0.18s ease, border-color 0.18s ease,
    box-shadow 0.18s ease, background-color 0.18s ease;

  &:hover {
    transform: translateY(-2px);
    background: var(--whui-card-bg-hover);
    border-color: var(--whui-card-border-hover);
    box-shadow: var(--whui-card-shadow-hover);
  }

  ${({ $hasSwitch, $statusActive }) =>
    $hasSwitch &&
    css`
      border-inline-start: 3px solid
        ${$statusActive ? 'var(--whui-primary)' : 'var(--whui-card-border)'};
    `}

  > .ant-card-body {
    height: 100%;
    padding: var(--whui-card-padding, 16px);
    display: flex;
    flex-direction: column;

    > .ant-card-meta {
      flex: 1;
    }

    .ant-card-meta-title {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .ant-card-meta-description {
      color: var(--whui-text-secondary);
      font-size: 13px;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover {
      transform: none;
    }
  }
`;

const ModCardTitleContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

// Matches the card body inline padding so the selection checkbox reaches the edge.
const CARD_BODY_PADDING = 16;

const selectable = css`
  ${ModCardTitleContainer} {
    ${modSelectBoxReach(CARD_BODY_PADDING)}
  }

  .ant-card-meta-section {
    overflow: visible;
    min-width: 0;
  }

  .ant-card-meta-title {
    overflow: visible;
  }

  .ant-card-meta-description {
    overflow: hidden;
  }

  &:hover ${ModSelectBox},
  &[data-selected] ${ModSelectBox},
  [data-selection-active] & ${ModSelectBox} {
    ${modSelectBoxRevealed}
  }

  @media (hover: none) {
    ${ModSelectBox} {
      ${modSelectBoxRevealed}
    }
  }

  &[data-selected] ${ModCardWrapperInner} {
    background-image: linear-gradient(
      var(--whui-selected-bg),
      var(--whui-selected-bg)
    );
    border-color: var(--whui-primary);
  }
`;

const ModCardWrapper = styled.div<{ $selectable?: boolean }>`
  > .ant-ribbon-wrapper {
    height: 100%;
  }

  ${({ $selectable }) => $selectable && selectable}
`;

const ModCardTitle = styled(EllipsisText)`
  flex: 1;
`;

const FavoriteButton = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: ${({ $active }) =>
    $active ? 'var(--whui-rate-star)' : 'var(--whui-text-muted)'};
  opacity: ${({ $active }) => ($active ? 1 : 0.45)};
  cursor: pointer;
  flex: none;
  transition: opacity 0.15s ease, color 0.15s ease, background-color 0.15s ease,
    transform 0.15s ease;

  &:hover {
    opacity: 1;
    color: var(--whui-rate-star);
    background: var(--whui-hover-bg);
    transform: scale(1.08);
  }

  &:focus-visible {
    opacity: 1;
    outline: 2px solid var(--whui-focus-border);
  }
`;

// antd's ribbon: its font size, its inline padding, and how far it overhangs
// the card's edge.
const RIBBON_FONT_SIZE = 14;
const RIBBON_PADDING = 8;
const RIBBON_OVERHANG = 8;
const CARD_BORDER = 1;

const ModCardTitleRibbonContent = styled.span`
  flex: none;
  margin-inline-start: 8px;
  margin-inline-end: -${CARD_BODY_PADDING + CARD_BORDER + RIBBON_OVERHANG}px;
  padding: 0 ${RIBBON_PADDING}px;
  font-size: ${RIBBON_FONT_SIZE}px;
  font-weight: normal;
  white-space: nowrap;
  visibility: hidden;
`;

const ModLocalIcon = styled(LocalModIcon)`
  margin-inline-start: 2px;
`;

const ModExternalIcon = styled(ExternalModIcon)`
  margin-inline-start: 2px;
`;

const ProcessChipsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
`;

const ProcessChip = styled.span`
  display: inline-flex;
  align-items: center;
  max-width: 150px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--whui-chip-bg);
  border: 1px solid var(--whui-border);
  color: var(--whui-text-secondary);
  font-size: 11px;
  line-height: 1.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ModCardActionsContainer = styled.div`
  display: flex;
  align-items: center;
  margin-top: var(--whui-card-actions-gap, 16px);
  padding-top: 10px;
  border-top: 1px solid var(--whui-divider);
  text-align: end;
  gap: 8px;

  > :last-child {
    margin-inline-start: auto;
  }
`;

const QuickSettingsButton = styled(Button)`
  && {
    padding-inline: 8px;
    color: var(--whui-text-secondary);

    &:hover {
      color: var(--whui-primary);
      border-color: var(--whui-accent-border);
    }
  }
`;

const ModRate = styled(Rate)`
  font-size: 13px;
  pointer-events: none;

  && > .ant-rate-star {
    margin-inline-end: 2px;
  }
`;

const StatSegment = styled.span`
  white-space: nowrap;
  color: var(--whui-text-secondary);
  font-size: 12px;
`;

const ReviewsCountButton = styled(Button)`
  && {
    padding-inline: 3px;
    margin-inline: -4px;
  }
`;

const RatingBreakdownTooltip = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 8px;
  align-items: center;
  min-width: 234px;
`;

const BreakdownLine = styled.div`
  display: contents;
`;

const BreakdownStars = styled.span`
  display: flex;
`;

const BreakdownRate = styled(Rate)`
  font-size: 12px;
  pointer-events: none;

  && > .ant-rate-star {
    margin-inline-end: 2px;
  }
`;

const BreakdownProgressContainer = styled.div`
  height: 8px;
  background-color: var(--whui-track-bg);
  border-radius: 4px;
`;

const BreakdownProgressBar = styled.div<{ $percentage: number }>`
  height: 100%;
  width: ${(props) => props.$percentage}%;
  background-color: var(--whui-rate-star);
  border-radius: 4px;
  animation: progressBarFill 0.3s ease;

  @keyframes progressBarFill {
    from {
      width: 0%;
    }
  }
`;

const BreakdownCount = styled.span`
  text-align: end;
  font-size: 12px;
  white-space: nowrap;
`;

function formatTargetProcessLabels(include?: string[]): string[] {
  if (!include || include.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const raw of include) {
    if (!raw) {
      continue;
    }
    const clean = raw.includes('\\')
      ? raw.substring(raw.lastIndexOf('\\') + 1)
      : raw;
    const key = clean.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    labels.push(clean);
  }
  return labels;
}

// Common button properties
type BaseButton = {
  text: React.ReactNode;
  onClick?: () => void;
  testId?: string;
  badge?: {
    tooltip?: string;
  };
};

// Action type discriminated union
type ButtonAction =
  | { type: 'navigate'; href: string }
  | {
      type: 'confirm';
      confirmText: string;
      confirmOkText?: string;
      confirmCancelText?: string;
      confirmIsDanger?: boolean;
    }
  | { type: 'action' };

type ModCardButton = BaseButton & ButtonAction;

interface Props {
  modId: string;
  ribbonText?: string;
  title: string;
  isLocal?: boolean;
  isExternal?: boolean;
  description?: string;
  modMetadata?: ModMetadata;
  repositoryDetails?: RepositoryDetails;
  listedRevision?: string;
  buttons: ModCardButton[];
  switch?: {
    title?: React.ReactNode;
    checked?: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
  };
  selection?: {
    checked: boolean;
    onChange: (checked: boolean, shiftKey: boolean) => void;
    label: string;
  };
  favorite?: {
    active: boolean;
    onToggle: () => void;
    label: string;
  };
  targetProcesses?: string[];
  quickSettingsAction?: {
    onClick: () => void;
    label: string;
  };
}

function ModCard(props: Props) {
  const { t } = useTranslation();

  const stats = props.repositoryDetails
    ? {
        reviews: props.repositoryDetails.reviews,
        users: props.repositoryDetails.users,
        rating: props.repositoryDetails.rating,
        ratingBreakdown: props.repositoryDetails.ratingBreakdown,
      }
    : null;
  const reviews = stats?.reviews;

  const nukedReason = catalogNukedReason(
    props.repositoryDetails,
    props.isExternal ? props.listedRevision : props.modMetadata?.version
  );
  const ribbonText = nukedReason ? t('mod.nuked.badge') : props.ribbonText;

  const processLabels = formatTargetProcessLabels(
    props.targetProcesses ?? props.modMetadata?.include
  );
  const visibleProcesses = processLabels.slice(0, 2);
  const hiddenProcessCount = processLabels.length - visibleProcesses.length;

  const renderRatingTooltip = () => {
    if (!stats) {
      return t('mod.notRated');
    }

    const totalUsers = stats.ratingBreakdown.reduce(
      (sum, count) => sum + count,
      0
    );

    if (totalUsers === 0) {
      return t('mod.notRated');
    }

    return (
      <RatingBreakdownTooltip>
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = stats.ratingBreakdown[stars - 1] ?? 0;
          const percentage = (count / totalUsers) * 100;
          return (
            <BreakdownLine key={stars}>
              <BreakdownStars>
                <BreakdownRate disabled value={stars} />
              </BreakdownStars>
              <BreakdownProgressContainer>
                <BreakdownProgressBar $percentage={percentage} />
              </BreakdownProgressContainer>
              <BreakdownCount>
                {t('mod.users', {
                  count,
                  formattedCount: count.toLocaleString(),
                })}
              </BreakdownCount>
            </BreakdownLine>
          );
        })}
      </RatingBreakdownTooltip>
    );
  };

  const renderReviewsCount = (count: number, openModal: () => void) => {
    const segment = (
      <StatSegment data-testid="mod-card-reviews">
        <FontAwesomeIcon icon={faComment} /> {formatCompactCount(count)}
      </StatSegment>
    );

    if (count === 0) {
      return segment;
    }

    return (
      <ReviewsCountButton
        type="text"
        size="small"
        aria-label={t('mod.reviews', {
          count,
          formattedCount: count.toLocaleString(),
        })}
        onClick={openModal}
      >
        {segment}
      </ReviewsCountButton>
    );
  };

  return (
    <ModCardWrapper
      data-testid="mod-card"
      data-mod-id={props.modId}
      data-selected={props.selection?.checked ? '' : undefined}
      $selectable={!!props.selection}
    >
      <ModCardRibbon
        text={
          nukedReason ? (
            <Tooltip
              title={<NukedReason reason={nukedReason} />}
              placement="bottom"
            >
              <span data-testid="mod-card-nuked">{ribbonText}</span>
            </Tooltip>
          ) : (
            ribbonText
          )
        }
        color={nukedReason ? 'red' : undefined}
        $hidden={!ribbonText}
      >
        <ModCardWrapperInner
          size="small"
          $hasSwitch={!!props.switch}
          $statusActive={!!props.switch?.checked}
        >
          <Card.Meta
            title={
              <>
                <ModCardTitleContainer data-testid="mod-card-title">
                  {props.selection && (
                    <ModSelectBox>
                      <Checkbox
                        data-testid="mod-card-select"
                        aria-label={props.selection.label}
                        checked={props.selection.checked}
                        onChange={(e) =>
                          props.selection?.onChange(
                            e.target.checked,
                            e.nativeEvent.shiftKey
                          )
                        }
                      />
                    </ModSelectBox>
                  )}
                  <ModCardTitle tooltipPlacement="bottom">
                    {props.title}
                  </ModCardTitle>
                  {props.isLocal && (
                    <Tooltip title={t('mod.editedLocally')} placement="bottom">
                      <ModLocalIcon aria-label={t('mod.editedLocally')} />
                    </Tooltip>
                  )}
                  {props.isExternal && (
                    <Tooltip title={t('mod.external')} placement="bottom">
                      <ModExternalIcon
                        data-testid="mod-card-external"
                        aria-label={t('mod.external')}
                      />
                    </Tooltip>
                  )}
                  {props.favorite && (
                    <Tooltip title={props.favorite.label} placement="bottom">
                      <FavoriteButton
                        type="button"
                        $active={props.favorite.active}
                        aria-label={props.favorite.label}
                        aria-pressed={props.favorite.active}
                        data-testid="mod-card-favorite"
                        onClick={props.favorite.onToggle}
                      >
                        <FontAwesomeIcon icon={faStar} />
                      </FavoriteButton>
                    </Tooltip>
                  )}
                  {ribbonText && (
                    <ModCardTitleRibbonContent>
                      {ribbonText}
                    </ModCardTitleRibbonContent>
                  )}
                </ModCardTitleContainer>
                {props.modMetadata && (
                  <ModMetadataLine
                    modMetadata={props.modMetadata}
                    singleLine={true}
                    repositoryDetails={props.repositoryDetails}
                  />
                )}
              </>
            }
            description={props.description || <i>{t('mod.noDescription')}</i>}
          />
          {visibleProcesses.length > 0 && (
            <ProcessChipsRow data-testid="mod-card-processes">
              {visibleProcesses.map((proc) => (
                <ProcessChip key={proc}>
                  {proc === '*'
                    ? t('modDetails.header.processes.all')
                    : proc}
                </ProcessChip>
              ))}
              {hiddenProcessCount > 0 && (
                <Tooltip
                  title={processLabels.join(', ')}
                  placement="bottom"
                >
                  <ProcessChip>+{hiddenProcessCount}</ProcessChip>
                </Tooltip>
              )}
            </ProcessChipsRow>
          )}
          <ModCardActionsContainer>
            {props.buttons.map((button, i) => {
              let buttonElement: React.ReactNode;

              switch (button.type) {
                case 'navigate':
                  buttonElement = (
                    <ButtonLink
                      key={i}
                      type="default"
                      size="small"
                      ghost
                      to={button.href}
                      data-testid={button.testId}
                      onClick={button.onClick}
                    >
                      {button.text}
                    </ButtonLink>
                  );
                  break;

                case 'confirm':
                  buttonElement = (
                    <PopconfirmModal
                      key={i}
                      placement="bottom"
                      title={button.confirmText}
                      okText={button.confirmOkText}
                      cancelText={button.confirmCancelText}
                      okButtonProps={{ danger: button.confirmIsDanger }}
                      onConfirm={() => button.onClick?.()}
                    >
                      <Button
                        type="default"
                        size="small"
                        ghost
                        data-testid={button.testId}
                      >
                        {button.text}
                      </Button>
                    </PopconfirmModal>
                  );
                  break;

                case 'action':
                  buttonElement = (
                    <Button
                      key={i}
                      type="default"
                      size="small"
                      ghost
                      data-testid={button.testId}
                      onClick={button.onClick}
                    >
                      {button.text}
                    </Button>
                  );
                  break;
              }

              if (button.badge) {
                return (
                  <Badge
                    key={i}
                    dot
                    title={button.badge.tooltip}
                    status="warning"
                  >
                    {buttonElement}
                  </Badge>
                );
              }

              return buttonElement;
            })}
            {props.quickSettingsAction && (
              <Tooltip
                title={props.quickSettingsAction.label}
                placement="bottom"
              >
                <QuickSettingsButton
                  type="default"
                  size="small"
                  ghost
                  aria-label={props.quickSettingsAction.label}
                  data-testid="mod-card-quick-settings"
                  onClick={props.quickSettingsAction.onClick}
                >
                  <FontAwesomeIcon icon={faSliders} />
                </QuickSettingsButton>
              </Tooltip>
            )}
            {props.switch && (
              <Tooltip title={props.switch.title} placement="bottom">
                <Switch
                  size="small"
                  checked={props.switch.checked}
                  disabled={props.switch.disabled}
                  data-testid="mod-card-switch"
                  onChange={(checked) => props.switch?.onChange(checked)}
                />
              </Tooltip>
            )}
            {stats && (
              <div>
                {reviews !== undefined && !props.isExternal && (
                  <>
                    <ModReviewsPopover
                      modId={props.modId}
                      modName={props.title}
                      reviews={reviews}
                    >
                      {(openModal) => renderReviewsCount(reviews, openModal)}
                    </ModReviewsPopover>
                    <Divider orientation="vertical" />
                  </>
                )}
                <Tooltip
                  title={t('mod.users', {
                    count: stats.users,
                    formattedCount: stats.users.toLocaleString(),
                  })}
                  placement="bottom"
                >
                  <StatSegment data-testid="mod-card-users">
                    <FontAwesomeIcon icon={faUser} />{' '}
                    {formatCompactCount(stats.users)}
                  </StatSegment>
                </Tooltip>
                <Divider orientation="vertical" />
                <Tooltip title={renderRatingTooltip} placement="bottom">
                  <span>
                    <ModRate disabled allowHalf value={stats.rating / 2} />
                  </span>
                </Tooltip>
              </div>
            )}
          </ModCardActionsContainer>
        </ModCardWrapperInner>
      </ModCardRibbon>
    </ModCardWrapper>
  );
}

export default ModCard;
