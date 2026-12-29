import React, { ReactNode, forwardRef } from 'react';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';

import { toDataFlag } from '@/utils/attributeFlags';
import { joinClassNames } from '@/utils/joinClassNames';

import styles from './WfoToggleGroup.module.css';

export type WfoToggleGroupSize = 'small' | 'medium';

export type WfoToggleGroupProps = Omit<ToggleGroup.Props, 'className'> & {
  className?: string;
  /** small: in dense places such as toolbars and card headers. */
  size?: WfoToggleGroupSize;
  /** Takes the full width of its container. The items share the width. */
  isFullWidth?: boolean;
  /** Keeps at least one item pressed: pressing the last pressed item does not unpress it. */
  disallowEmptySelection?: boolean;
};

/**
 * A row of toggle buttons that share one state, for example to switch between a list and a grid view.
 * Only one item is pressed at a time; set `multiple` to allow more. The value is an array of the `value`s of the
 * pressed items. Use `value` and `onValueChange` to control it, or `defaultValue` to let it control itself.
 * Arrow keys move the focus between the items. Give the group an `aria-label`.
 */
export const WfoToggleGroup = forwardRef<HTMLDivElement, WfoToggleGroupProps>(
  (
    {
      size = 'medium',
      isFullWidth = false,
      disallowEmptySelection = false,
      onValueChange,
      className,
      ...toggleGroupProps
    },
    ref,
  ) => {
    // Canceling the change keeps the item pressed, also when the group controls its own value.
    const handleValueChange = (nextGroupValue: string[], eventDetails: ToggleGroup.ChangeEventDetails) => {
      if (disallowEmptySelection && nextGroupValue.length === 0) {
        eventDetails.cancel();
        return;
      }
      onValueChange?.(nextGroupValue, eventDetails);
    };

    return (
      <ToggleGroup
        {...toggleGroupProps}
        ref={ref}
        onValueChange={handleValueChange}
        data-size={size}
        data-full-width={toDataFlag(isFullWidth)}
        className={joinClassNames(styles.group, className)}
      />
    );
  },
);
WfoToggleGroup.displayName = 'WfoToggleGroup';

export type WfoToggleGroupItemProps = Omit<Toggle.Props, 'value' | 'className'> & {
  className?: string;
  /** Identifies the item in the value of the group. */
  value: string;
  /** Decorative icon before the text. Screen readers skip it. Without children, give the item an aria-label. */
  icon?: ReactNode;
};

/** One toggle button in a `WfoToggleGroup`. It has `aria-pressed` and a `data-pressed` attribute while pressed. */
export const WfoToggleGroupItem = forwardRef<HTMLButtonElement, WfoToggleGroupItemProps>(
  ({ icon, className, children, ...toggleProps }, ref) => {
    const isIconOnly = !children;

    return (
      <Toggle
        {...toggleProps}
        ref={ref}
        data-icon-only={toDataFlag(isIconOnly)}
        className={joinClassNames(styles.item, className)}
      >
        {icon && (
          <span aria-hidden="true" className={styles.icon}>
            {icon}
          </span>
        )}
        {children ?
          <span className={styles.label}>{children}</span>
        : null}
      </Toggle>
    );
  },
);
WfoToggleGroupItem.displayName = 'WfoToggleGroupItem';
