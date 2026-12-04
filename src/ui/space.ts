import { wfoTokens } from '@/tokens/generated/tokens';

/** The steps of the space scale: the number of a `--wfo-space-*` token, or 0. 100 = 8px. */
export const wfoSpaces = [0, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800] as const;

/** A step of the space scale. Layout parts take it for padding and gap. */
export type WfoSpace = (typeof wfoSpaces)[number];

/** The CSS value of a step: its token reference from tokens.ts. A step without a token does not compile. */
export const toSpaceValue = (space: WfoSpace) => (space === 0 ? '0' : wfoTokens[`space${space}` as const]);
