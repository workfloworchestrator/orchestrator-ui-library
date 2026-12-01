import { css } from '@emotion/react';

import { WfoThemeHelpers } from '@/hooks';

export const getWfoRowActionsMenuStyles = ({ theme }: WfoThemeHelpers) => {
  const iconSize = theme.size.base;

  // Same spacing as the subscription action items, so every row in the menu has the same height
  const menuItemStyle = css({
    whiteSpace: 'nowrap',
    paddingBlock: theme.size.s,
  });

  // A fixed box: icons have different own sizes, and the labels must line up
  const menuItemIconStyle = css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: iconSize,
    height: iconSize,
    svg: { width: iconSize, height: iconSize },
  });

  return {
    menuItemStyle,
    menuItemIconStyle,
  };
};
