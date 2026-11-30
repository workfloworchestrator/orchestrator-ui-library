import type { WfoStatusColor } from '@/ui';

/**
 * The color of a ready-made summary card: a fixed color, or a rule that gets the count,
 * for example `(count) => (count === 0 ? 'success' : 'danger')`.
 */
export type SummaryCardColor = WfoStatusColor | ((count: number) => WfoStatusColor);

/** The optional `color` prop of every ready-made summary card. Without it, the card uses its own default. */
export type SummaryCardColorProps = {
  color?: SummaryCardColor;
};

/** For a count where more is worse, for example failed tasks: red above 0, green at 0. */
export const moreIsWorseCountColor = (count: number): WfoStatusColor => (count > 0 ? 'danger' : 'success');

const toCount = (count: number | string): number | undefined => {
  if (typeof count === 'string' && count.trim() === '') return undefined;
  const countAsNumber = Number(count);
  return Number.isFinite(countAsNumber) ? countAsNumber : undefined;
};

/** A fixed color as it is. A rule gets the count; while the count is unknown (for example '-' while loading), blue. */
export const getSummaryCardColor = (color: SummaryCardColor, count: number | string): WfoStatusColor => {
  if (typeof color !== 'function') return color;
  const knownCount = toCount(count);
  return knownCount === undefined ? 'info' : color(knownCount);
};
