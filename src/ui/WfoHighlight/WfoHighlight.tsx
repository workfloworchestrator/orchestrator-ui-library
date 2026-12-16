import React, { FC } from 'react';

import styles from './WfoHighlight.module.css';

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export type WfoHighlightProps = {
  /** The text to show. */
  text: string;
  /** The part to mark, found in any case. Only the first match is marked. */
  search: string;
  className?: string;
};

/** Shows a text with the first match of `search` marked, for example in a search result. */
export const WfoHighlight: FC<WfoHighlightProps> = ({ text, search, className }) => {
  const searchText = search.trim();
  const match = searchText ? new RegExp(escapeRegExp(searchText), 'i').exec(text) : null;

  if (!match) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {text.slice(0, match.index)}
      <mark className={styles.mark}>{match[0]}</mark>
      {text.slice(match.index + match[0].length)}
    </span>
  );
};
