import type { ClientRect } from '@dnd-kit/core';

import { visibleRectSortingStrategy } from './skipHiddenItems';

const toRect = (left: number, top: number, size = 100): ClientRect => ({
  left,
  top,
  width: size,
  height: size,
  right: left + size,
  bottom: top + size,
});
const HIDDEN_RECT = toRect(0, 0, 0);

// A 3-column grid. The item at index 1 renders nothing, so the visible items are 0, 2, 3, 4, 5.
const gridRects = [
  toRect(100, 100),
  HIDDEN_RECT,
  toRect(300, 100),
  toRect(500, 100),
  toRect(100, 300),
  toRect(300, 300),
];

const getTransform = (index: number, activeIndex: number, overIndex: number) =>
  visibleRectSortingStrategy({
    rects: gridRects,
    activeIndex,
    overIndex,
    index,
    activeNodeRect: gridRects[activeIndex],
  });

describe('visibleRectSortingStrategy', () => {
  it('moves an item into the next visible slot, not into the slot of a hidden item', () => {
    // Drag the item at index 4 to the first place: the first item moves one visible slot to the right.
    expect(getTransform(0, 4, 0)).toEqual({ x: 200, y: 0, scaleX: 1, scaleY: 1 });
    // The item at index 3 wraps to the next row.
    expect(getTransform(3, 4, 0)).toEqual({ x: -400, y: 200, scaleX: 1, scaleY: 1 });
  });

  it('does not move a hidden item', () => {
    expect(getTransform(1, 4, 0)).toBeNull();
  });
});
