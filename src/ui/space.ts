/** The steps of the space scale: the number of a `--wfo-space-*` token, or 0. 100 = 8px. */
export const wfoSpaces = [0, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800] as const;

/** A step of the space scale. Layout parts take it for padding and gap. */
export type WfoSpace = (typeof wfoSpaces)[number];

export const toSpaceValue = (space: WfoSpace) => (space === 0 ? '0' : `var(--wfo-space-${space})`);
