import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import styled, { css } from 'styled-components';

export const QuickFilterRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

export const QuickFilterChip = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid
    ${({ $active }) =>
      $active ? 'var(--whui-accent-border)' : 'var(--whui-border)'};
  background: ${({ $active }) =>
    $active ? 'var(--whui-accent-soft)' : 'var(--whui-card-bg)'};
  color: ${({ $active }) =>
    $active ? 'var(--whui-text)' : 'var(--whui-text-secondary)'};
  font-size: 12px;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    border-color: ${({ $active }) =>
      $active ? 'var(--whui-primary)' : 'var(--whui-card-border-hover)'};
    color: var(--whui-text);
    background: ${({ $active }) =>
      $active ? 'var(--whui-accent-soft-hover)' : 'var(--whui-hover-bg)'};
  }

  &:focus-visible {
    outline: 2px solid var(--whui-focus-border);
    outline-offset: 1px;
  }

  ${({ $active }) =>
    $active &&
    css`
      svg {
        color: var(--whui-primary);
      }
    `}
`;

export const QuickFilterCount = styled.span<{ $active?: boolean }>`
  padding: 0 6px;
  height: 18px;
  line-height: 18px;
  border-radius: 999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  background: ${({ $active }) =>
    $active ? 'var(--whui-accent-soft-hover)' : 'var(--whui-chip-bg)'};
  color: ${({ $active }) =>
    $active ? 'var(--whui-text)' : 'var(--whui-text-muted)'};
`;

export const StatusSummaryPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--whui-card-bg);
  border: 1px solid var(--whui-border);
  font-size: 12px;
  color: var(--whui-text-secondary);
`;

export const StatusDot = styled.span<{ $active?: boolean }>`
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: ${({ $active }) =>
    $active ? 'var(--whui-success)' : 'var(--whui-text-muted)'};
`;

export const SearchShortcutBadge = styled.kbd`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 5px;
  border: 1px solid var(--whui-border-strong);
  background: var(--whui-chip-bg);
  color: var(--whui-text-muted);
  font-size: 11px;
  font-family: monospace;
  line-height: 1;
  user-select: none;
`;

export interface QuickFilterChipItem {
  key: string;
  label: string;
  count?: number;
  active: boolean;
  icon?: IconDefinition;
  onClick: () => void;
}

export function QuickFilterChips({
  items,
  trailing,
}: {
  items: QuickFilterChipItem[];
  trailing?: React.ReactNode;
}) {
  return (
    <QuickFilterRow data-testid="quick-filter-bar">
      {items.map((item) => (
        <QuickFilterChip
          key={item.key}
          type="button"
          $active={item.active}
          aria-pressed={item.active}
          data-testid={`quick-filter-${item.key}`}
          onClick={item.onClick}
        >
          {item.icon && <FontAwesomeIcon icon={item.icon} />}
          <span>{item.label}</span>
          {item.count !== undefined && (
            <QuickFilterCount $active={item.active}>
              {item.count}
            </QuickFilterCount>
          )}
        </QuickFilterChip>
      ))}
      {trailing}
    </QuickFilterRow>
  );
}
