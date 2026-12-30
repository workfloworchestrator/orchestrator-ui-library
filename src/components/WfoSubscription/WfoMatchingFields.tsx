import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { WfoHighlightedText } from '@/components/WfoHighlightedText';
import type { MatchingField, MatchingFieldRetriever } from '@/types';

import styles from './WfoMatchingFields.module.css';

/**
 * Names the input of the user that matched a field: the search text or a filter. All text retrievers map to search,
 * so the label tells the user why a row is in the results without naming the search algorithm.
 */
const MATCH_SOURCE_TRANSLATION_KEYS: Record<MatchingFieldRetriever, string> = {
  fuzzy: 'matchedBySearch',
  semantic: 'matchedBySearch',
  hybrid: 'matchedBySearch',
  structured: 'matchedByFilter',
};

// Undefined without a retriever (orchestrator-core before 5.7.0) or with one this version does not know
const getMatchSourceTranslationKey = (retriever: MatchingField['retriever']): string | undefined =>
  retriever ? MATCH_SOURCE_TRANSLATION_KEYS[retriever] : undefined;

const getMatchingFieldKey = ({ path, text }: MatchingField) => `${path}:${text}`;

const isSearchMatch = ({ retriever }: MatchingField) =>
  retriever === 'fuzzy' || retriever === 'semantic' || retriever === 'hybrid';

/**
 * A text retriever can return a field that only resembles the search text, so nothing in it is highlighted and its path
 * and value do not explain the match. A match on a filter can have nothing to highlight as well, for example with `!=`,
 * and is still a match: its value is what the user asked for.
 */
const hasNoExactMatch = (matchingField: MatchingField) =>
  isSearchMatch(matchingField) && !matchingField.highlightIndices?.length;

type WfoMatchingFieldsProps = {
  matchingFields?: MatchingField[] | null;
};

export const WfoMatchingFields: FC<WfoMatchingFieldsProps> = ({ matchingFields }) => {
  const t = useTranslations('common');

  if (!matchingFields || matchingFields.length === 0) return null;

  const renderMatchSourceLabel = (retriever: MatchingField['retriever']) => {
    const matchSourceTranslationKey = getMatchSourceTranslationKey(retriever);
    if (!matchSourceTranslationKey) return null;
    return (
      <>
        <strong>{t(matchSourceTranslationKey)}:</strong>{' '}
      </>
    );
  };

  const renderNoExactMatchLine = (matchingField: MatchingField) => (
    <li>
      {renderMatchSourceLabel(matchingField.retriever)}
      <span className={styles.noExactMatch}>({t('noExactMatch')})</span>
    </li>
  );

  const noExactMatchField = matchingFields.find(hasNoExactMatch);
  const exactMatchingFields = matchingFields.filter((matchingField) => !hasNoExactMatch(matchingField));
  const hasHighlightedSearchMatch = exactMatchingFields.some(isSearchMatch);

  return (
    <ul className={styles.list}>
      {noExactMatchField && !hasHighlightedSearchMatch && renderNoExactMatchLine(noExactMatchField)}
      {exactMatchingFields.map((matchingField) => (
        <li key={getMatchingFieldKey(matchingField)}>
          {renderMatchSourceLabel(matchingField.retriever)}
          {matchingField.path}:{' '}
          <WfoHighlightedText text={matchingField.text} highlightIndices={matchingField.highlightIndices} />
        </li>
      ))}
    </ul>
  );
};
