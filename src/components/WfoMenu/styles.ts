import { css } from '@emotion/react';

import { WfoThemeHelpers } from '@/hooks';

export const getWfoMenuStyles = ({ theme }: WfoThemeHelpers) => {
  // Same spacing as the subscription action items, so every row in the menu has the same height
  const menuItemStyle = css({
    whiteSpace: 'nowrap',
    paddingBlock: theme.size.s,
  });

  return {
    menuItemStyle,
  };
};
