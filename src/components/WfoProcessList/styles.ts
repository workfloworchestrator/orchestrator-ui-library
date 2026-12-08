import { css } from '@emotion/react';

import { WfoThemeHelpers } from '@/hooks';

export const getWfoProcessListDeltaStyles = ({ theme }: WfoThemeHelpers) => {
  const loadingSpinnerStyle = css({
    padding: theme.size.m,
  });

  return {
    loadingSpinnerStyle,
  };
};
