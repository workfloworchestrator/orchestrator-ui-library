import React, { CSSProperties, ReactNode, forwardRef } from 'react';

import { Popover } from '@base-ui/react/popover';

import { joinClassNames } from '@/utils/joinClassNames';

import { WfoSpace, toSpaceValue } from '../space';
import styles from './WfoPopover.module.css';

/** Space between the trigger and the popup in pixels. */
const POPUP_OFFSET = 4;
/** Least space between the popup and the edge of the window in pixels. */
const WINDOW_EDGE_SPACE = 16;

export type WfoPopoverRootProps = Popover.Root.Props;

/**
 * Holds the open state. Use `open` and `onOpenChange` to control it, or `defaultOpen` to let it control itself.
 * Escape and a click outside close the popup. Focus is not trapped: Tab past the last element closes the popup and
 * goes on to the element after the trigger. A thin wrapper, so React DevTools and Storybook show the Wfo name.
 */
export const WfoPopoverRoot = (rootProps: WfoPopoverRootProps) => <Popover.Root {...rootProps} />;

export type WfoPopoverTriggerProps = Popover.Trigger.Props;

/**
 * Opens and closes the popup. Pass your button as `render`, for example `render={<WfoButton>Open</WfoButton>}`:
 * it gets the click handler and the aria attributes. Without `render` it is an unstyled `<button>`.
 */
export const WfoPopoverTrigger = forwardRef<HTMLButtonElement, WfoPopoverTriggerProps>((triggerProps, ref) => (
  <Popover.Trigger ref={ref} {...triggerProps} />
));
WfoPopoverTrigger.displayName = 'WfoPopoverTrigger';

export type WfoPopoverPopupProps = {
  /** The content of the popup. */
  children: ReactNode;
  /** Side of the trigger where the popup opens. It moves to the other side when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Lines the popup up with the start, center or end of the trigger. */
  align?: 'start' | 'center' | 'end';
  /** Space inside the popup, as a space token. */
  padding?: WfoSpace;
  /**
   * What gets focus when the popup opens. Default: the first element that can get focus, or the popup itself
   * when opened by touch. Give a ref, or a function that gets how it opened ('mouse', 'touch', 'keyboard', ...).
   */
  initialFocus?: Popover.Popup.Props['initialFocus'];
  /** What gets focus when the popup closes. Default: the trigger. */
  finalFocus?: Popover.Popup.Props['finalFocus'];
  /** Name of the popup for screen readers, when it has no visible title. */
  'aria-label'?: string;
  className?: string;
};

/**
 * The floating panel. It renders in a portal above the page, so a parent with overflow hidden does not cut it off.
 * It has no arrow, sits 4px from the trigger and has a floating shadow.
 */
export const WfoPopoverPopup = forwardRef<HTMLDivElement, WfoPopoverPopupProps>(
  ({ children, side = 'bottom', align = 'center', padding = 200, className, ...popupProps }, ref) => (
    <Popover.Portal>
      <Popover.Positioner
        side={side}
        align={align}
        sideOffset={POPUP_OFFSET}
        collisionPadding={WINDOW_EDGE_SPACE}
        className={styles.positioner}
      >
        <Popover.Popup
          {...popupProps}
          ref={ref}
          className={joinClassNames(styles.popup, className)}
          style={{ '--wfo-popover-padding': toSpaceValue(padding) } as CSSProperties}
        >
          {children}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  ),
);
WfoPopoverPopup.displayName = 'WfoPopoverPopup';
