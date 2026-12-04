import React, { FC, ReactElement, ReactNode } from 'react';

import { Tooltip } from '@base-ui/react/tooltip';

import styles from './WfoTooltip.module.css';

/** Space between the element and the tooltip in pixels. The arrow fills part of it. */
const TOOLTIP_OFFSET = 10;

export type WfoTooltipProps = {
  /** The text of the tooltip. Keep it short. */
  content: ReactNode;
  /**
   * The element that shows the tooltip on hover and keyboard focus. It gets event handlers and a ref, so use an
   * element such as `<span>`, or a part that passes them on, such as WfoButton.
   */
  children: ReactElement;
  /** Side of the element where the tooltip opens. It moves to the other side when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Milliseconds before the tooltip opens on hover. */
  delay?: number;
};

/**
 * Short extra text for an element, on hover and keyboard focus. Screen readers do not read it and touch screens do
 * not show it: give the element its own accessible name, and put text that people need on the page.
 */
export const WfoTooltip: FC<WfoTooltipProps> = ({ content, children, side = 'top', delay = 250 }) => (
  <Tooltip.Root>
    <Tooltip.Trigger delay={delay} render={children} />
    <Tooltip.Portal>
      <Tooltip.Positioner side={side} sideOffset={TOOLTIP_OFFSET} className={styles.positioner}>
        <Tooltip.Popup className={styles.popup}>
          <Tooltip.Arrow className={styles.arrow} />
          {content}
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
);
