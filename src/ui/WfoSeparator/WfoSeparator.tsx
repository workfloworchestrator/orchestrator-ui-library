import React, { forwardRef } from 'react';

import { Separator } from '@base-ui/react/separator';

import { joinClassNames } from '@/utils/joinClassNames';

import styles from './WfoSeparator.module.css';

export type WfoSeparatorProps = Omit<Separator.Props, 'className' | 'style'> & {
  /**
   * For other space around the line than the default 16px, set `--wfo-separator-margin` to a space token in this class.
   * It is the space above and below, or left and right when vertical.
   */
  className?: string;
};

/** A vertical separator takes its height from a flex row around it. */
export const WfoSeparator = forwardRef<HTMLDivElement, WfoSeparatorProps>(
  ({ orientation = 'horizontal', className, ...separatorProps }, ref) => (
    <Separator
      {...separatorProps}
      ref={ref}
      orientation={orientation}
      className={joinClassNames(styles.separator, className)}
    />
  ),
);
WfoSeparator.displayName = 'WfoSeparator';
