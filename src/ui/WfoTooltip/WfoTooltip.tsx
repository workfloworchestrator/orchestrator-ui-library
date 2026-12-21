import React, { FC, ReactNode } from 'react';

import { Tooltip } from '@base-ui/react/tooltip';

import { joinClassNames } from '@/utils/joinClassNames';

import styles from './WfoTooltip.module.css';

/** Space between the children and the tooltip in pixels. The arrow fills part of it. */
const TOOLTIP_OFFSET = 10;

export type WfoTooltipProps = {
  /** The content of the tooltip: a short text, or a longer value of a table cell. */
  tooltipContent: ReactNode;
  /**
   * What shows the tooltip on hover and keyboard focus. It is wrapped in a full width block, so a whole table cell
   * shows the tooltip, not only its text.
   */
  children: ReactNode;
  /** Class of the tooltip itself, not of the children. */
  className?: string;
  /** Side of the children where the tooltip opens. It moves to the other side when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Milliseconds before the tooltip opens on hover. */
  delay?: number;
};

/**
 * Extra text for an element, on hover and keyboard focus. Screen readers do not read it and touch screens do not
 * show it: give the element its own accessible name, and put text that people need on the page.
 */
export const WfoTooltip: FC<WfoTooltipProps> = ({
  tooltipContent,
  children,
  className,
  side = 'bottom',
  delay = 250,
}) => (
  <Tooltip.Root>
    <Tooltip.Trigger delay={delay} render={<div className={styles.trigger} />}>
      {children}
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Positioner side={side} sideOffset={TOOLTIP_OFFSET} className={styles.positioner}>
        <Tooltip.Popup className={joinClassNames(styles.popup, className)}>
          <Tooltip.Arrow className={styles.arrow} />
          {tooltipContent}
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
);
