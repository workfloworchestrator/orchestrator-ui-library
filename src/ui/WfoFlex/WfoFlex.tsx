import React, { CSSProperties, HTMLAttributes, forwardRef } from 'react';

import { toDataFlag } from '@/utils/attributeFlags';
import { joinClassNames } from '@/utils/joinClassNames';

import { WfoSpace, toSpaceValue } from '../space';
import styles from './WfoFlex.module.css';

export type WfoFlexDirection = 'row' | 'rowReverse' | 'column' | 'columnReverse';
export type WfoFlexAlignItems = 'stretch' | 'start' | 'center' | 'end' | 'baseline';
export type WfoFlexJustifyContent = 'start' | 'center' | 'end' | 'spaceBetween' | 'spaceAround' | 'spaceEvenly';

export type WfoFlexGroupProps = HTMLAttributes<HTMLDivElement> & {
  /** Space between the items, as a space token. */
  gap?: WfoSpace;
  /** The direction of the items. */
  direction?: WfoFlexDirection;
  /** Lines the items up across the direction. stretch: in a row, every item is as tall as the tallest one. */
  alignItems?: WfoFlexAlignItems;
  /** Spreads the items along the direction. */
  justifyContent?: WfoFlexJustifyContent;
  /** Lets the items wrap to a new line when they do not fit. */
  isWrapping?: boolean;
  /** On screens narrower than 768px, a row wraps and every WfoFlexItem takes the full width. On by default. */
  isResponsive?: boolean;
};

/** Only a row stacks on small screens; a column already is one. */
const isResponsiveRow = (direction: WfoFlexDirection, isResponsive: boolean) =>
  isResponsive && !direction.startsWith('column');

const getGroupStyle = (style: CSSProperties | undefined, gap: WfoSpace) =>
  ({ ...style, '--wfo-flex-group-gap': toSpaceValue(gap) }) as CSSProperties;

/**
 * Puts its children in a row or a column, with a space token between them. Takes every native `<div>` prop.
 * By default the items stretch, the gap is 200 (16px) and a row stacks on small screens.
 */
export const WfoFlexGroup = forwardRef<HTMLDivElement, WfoFlexGroupProps>(
  (
    {
      gap = 200,
      direction = 'row',
      alignItems = 'stretch',
      justifyContent = 'start',
      isWrapping = false,
      isResponsive = true,
      className,
      style,
      ...divProps
    },
    ref,
  ) => (
    <div
      {...divProps}
      ref={ref}
      data-direction={direction}
      data-align-items={alignItems}
      data-justify-content={justifyContent}
      data-wrapping={toDataFlag(isWrapping)}
      data-responsive={toDataFlag(isResponsiveRow(direction, isResponsive))}
      className={joinClassNames(styles.group, className)}
      style={getGroupStyle(style, gap)}
    />
  ),
);
WfoFlexGroup.displayName = 'WfoFlexGroup';

export type WfoFlexItemGrow = boolean | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type WfoFlexItemProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * true: shares the free space equally with the other growing items.
   * false: only as wide as its content.
   * A number: takes that many shares of the free space, for example 2 next to an item with 1.
   */
  grow?: WfoFlexItemGrow;
};

/** A number of shares goes in a CSS variable; true and false need none. */
const getItemStyle = (style: CSSProperties | undefined, grow: WfoFlexItemGrow) =>
  typeof grow === 'number' ? ({ ...style, '--wfo-flex-item-grow': grow } as CSSProperties) : style;

/**
 * One item in a WfoFlexGroup. Takes every native `<div>` prop.
 * It is a column itself, so a panel inside fills the item.
 */
export const WfoFlexItem = forwardRef<HTMLDivElement, WfoFlexItemProps>(
  ({ grow = true, className, style, ...divProps }, ref) => (
    <div
      {...divProps}
      ref={ref}
      data-grow={toDataFlag(grow !== false)}
      className={joinClassNames(styles.item, className)}
      style={getItemStyle(style, grow)}
    />
  ),
);
WfoFlexItem.displayName = 'WfoFlexItem';
