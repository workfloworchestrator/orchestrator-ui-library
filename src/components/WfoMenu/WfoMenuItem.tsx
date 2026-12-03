import React, { FC, ReactNode } from 'react';

import { EuiContextMenuItem } from '@elastic/eui';

import { useOrchestratorTheme, useWithOrchestratorTheme } from '@/hooks';
import { WfoIconProps } from '@/icons/WfoIconProps';

import { useOptionalWfoMenu } from './WfoMenuContext';
import { getWfoMenuStyles } from './styles';

export type WfoMenuItemProps = {
  children: ReactNode;
  onClick: () => void;
  // The menu gives every icon the same size and color, so the labels line up
  icon?: FC<WfoIconProps>;
  disabled?: boolean;
  closeOnClick?: boolean;
};

export const WfoMenuItem: FC<WfoMenuItemProps> = ({ children, onClick, icon: Icon, disabled, closeOnClick = true }) => {
  const { theme } = useOrchestratorTheme();
  const { menuItemStyle } = useWithOrchestratorTheme(getWfoMenuStyles);
  const menu = useOptionalWfoMenu();
  const iconSize = theme.base;

  const handleClick = () => {
    if (closeOnClick) {
      menu?.closeMenu();
    }
    onClick();
  };

  return (
    <EuiContextMenuItem
      icon={Icon && <Icon width={iconSize} height={iconSize} color={theme.colors.textPrimary} />}
      disabled={disabled}
      css={menuItemStyle}
      onClick={handleClick}
    >
      {children}
    </EuiContextMenuItem>
  );
};
