import { closestCenter } from '@dnd-kit/core';
import type { ClientRect, CollisionDetection } from '@dnd-kit/core';
import { rectSortingStrategy } from '@dnd-kit/sortable';
import type { SortingStrategy } from '@dnd-kit/sortable';

/**
 * An item that renders nothing has `display: none` (see `WfoSortableItem`), so its rect is all zeros:
 * the top-left corner of the window. Without these helpers, an item that moves into that slot flies there.
 */
const isHiddenRect = (rect: ClientRect | null | undefined) => !rect || (rect.width === 0 && rect.height === 0);

/** Like `rectSortingStrategy`, but hidden items take no slot: the others move only between visible slots. */
export const visibleRectSortingStrategy: SortingStrategy = (sortingArguments) => {
  const { rects, activeIndex, overIndex, index } = sortingArguments;
  if (isHiddenRect(rects[index])) return null;

  const visibleRectIndexes = rects.flatMap((rect, rectIndex) => (isHiddenRect(rect) ? [] : [rectIndex]));
  const toVisibleIndex = (rectIndex: number) => visibleRectIndexes.indexOf(rectIndex);

  return rectSortingStrategy({
    ...sortingArguments,
    rects: visibleRectIndexes.map((rectIndex) => rects[rectIndex]),
    activeIndex: toVisibleIndex(activeIndex),
    overIndex: toVisibleIndex(overIndex),
    index: toVisibleIndex(index),
  });
};

/** Like `closestCenter`, but a hidden item is never the drop target. */
export const closestVisibleCenter: CollisionDetection = (collisionArguments) =>
  closestCenter({
    ...collisionArguments,
    droppableContainers: collisionArguments.droppableContainers.filter(
      (droppableContainer) => !isHiddenRect(collisionArguments.droppableRects.get(droppableContainer.id)),
    ),
  });
