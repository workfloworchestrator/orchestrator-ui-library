import React, { ReactElement, ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon, EuiContextMenuItem, EuiContextMenuPanel, EuiHorizontalRule, EuiPopover } from '@elastic/eui';

import { ColumnType, WfoTableControlColumnConfig } from '@/components/WfoTable/WfoTable';
import { useOrchestratorTheme, useWithOrchestratorTheme } from '@/hooks';
import { WfoDotsHorizontal } from '@/icons/WfoDotsHorizontal';

import { getWfoRowActionsMenuStyles } from './styles';

// Pages describe row actions with this type only. It has no UI kit types, so only this file
// changes when the menu moves from EUI to Base UI (Menu.Root / Menu.Trigger / Menu.Popup / Menu.Item).
export type WfoRowAction =
  | {
      id: string;
      label: string;
      icon?: ReactElement;
      onClick: () => void;
      disabled?: boolean;
    }
  // Custom content, e.g. a list of actions that loads when the menu opens
  | {
      id: string;
      render: (closeMenu: () => void) => ReactNode;
    };

export type WfoRowActionsMenuProps = {
  actions: WfoRowAction[];
};

// The one "..." menu that holds every action of a table row
export const WfoRowActionsMenu = ({ actions }: WfoRowActionsMenuProps) => {
  const { theme } = useOrchestratorTheme();
  const { menuItemStyle, menuItemIconStyle } = useWithOrchestratorTheme(getWfoRowActionsMenuStyles);
  const t = useTranslations('common');
  const [isOpen, setIsOpen] = useState(false);

  if (actions.length === 0) {
    return null;
  }

  const closeMenu = () => setIsOpen(false);

  const menuItems = actions.map((action, actionIndex) =>
    'render' in action ?
      // Custom content is its own section, below the standard items
      <div key={action.id}>
        {actionIndex > 0 && <EuiHorizontalRule margin="none" />}
        {action.render(closeMenu)}
      </div>
    : <EuiContextMenuItem
        key={action.id}
        icon={<span css={menuItemIconStyle}>{action.icon}</span>}
        disabled={action.disabled}
        css={menuItemStyle}
        onClick={() => {
          closeMenu();
          action.onClick();
        }}
      >
        {action.label}
      </EuiContextMenuItem>,
  );

  return (
    <EuiPopover
      button={
        <EuiButtonIcon
          iconType={() => <WfoDotsHorizontal color={theme.colors.textDisabled} />}
          onClick={() => setIsOpen(!isOpen)}
          aria-label={t('rowActions')}
        />
      }
      isOpen={isOpen}
      closePopover={closeMenu}
      panelPaddingSize="none"
      anchorPosition="downLeft"
    >
      <EuiContextMenuPanel items={menuItems} />
    </EuiPopover>
  );
};

// The "..." column that a table puts first
export const getRowActionsColumn = <T extends object>(
  getRowActions: (row: T) => WfoRowAction[],
): WfoTableControlColumnConfig<T> => ({
  rowActions: {
    columnType: ColumnType.CONTROL,
    width: '36px',
    renderControl: (row) => <WfoRowActionsMenu actions={getRowActions(row)} />,
  },
});
