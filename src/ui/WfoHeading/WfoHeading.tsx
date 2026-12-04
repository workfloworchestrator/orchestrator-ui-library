import React, { ComponentPropsWithoutRef, FC } from 'react';

import { joinClassNames } from '@/utils/joinClassNames';

import styles from './WfoHeading.module.css';

export type WfoHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type WfoHeadingProps = Omit<ComponentPropsWithoutRef<'h1'>, 'className' | 'style'> & {
  /** The tag, `h1` to `h6`. It sets the place in the page outline for screen readers. Do not skip levels. */
  level: WfoHeadingLevel;
  /** How big it looks, 1 (largest) to 6. Default: the same as `level`. */
  appearanceLevel?: WfoHeadingLevel;
};

/** A heading. `level` gives the structure, `appearanceLevel` gives the look, so an h2 can look like a small h4. */
export const WfoHeading: FC<WfoHeadingProps> = ({ level, appearanceLevel = level, ...headingProps }) => {
  const HeadingTag = `h${level}` as const;

  return (
    <HeadingTag
      {...headingProps}
      data-appearance-level={appearanceLevel}
      className={joinClassNames(styles.root, styles[`appearanceLevel${appearanceLevel}`])}
    />
  );
};
