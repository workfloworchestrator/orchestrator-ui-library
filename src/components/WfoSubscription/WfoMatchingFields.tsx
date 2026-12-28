import React, { FC, ReactNode } from 'react';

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

// A search match without a highlight does not tell the user why the row matched. A filter match always does.
const isVisibleMatchingField = ({ retriever, highlightIndices }: MatchingField): boolean =>
  getMatchSourceTranslationKey(retriever) !== 'matchedBySearch' || !!highlightIndices?.length;

type WfoMatchingFieldsProps = {
  matchingFields: MatchingField[];
};

const WfoMatchingFields: FC<WfoMatchingFieldsProps> = ({ matchingFields }) => {
  const t = useTranslations('common');

  const renderMatchSourceLabel = (retriever: MatchingField['retriever']) => {
    const matchSourceTranslationKey = getMatchSourceTranslationKey(retriever);
    if (!matchSourceTranslationKey) return null;
    return (
      <>
        <strong>{t(matchSourceTranslationKey)}:</strong>{' '}
      </>
    );
  };

  return (
    <ul className={styles.list}>
      {matchingFields.map((matchingField) => (
        <li key={getMatchingFieldKey(matchingField)}>
          {renderMatchSourceLabel(matchingField.retriever)}
          {matchingField.path}:{' '}
          <WfoHighlightedText text={matchingField.text} highlightIndices={matchingField.highlightIndices} />
        </li>
      ))}
    </ul>
  );
};

/** The tooltip content of a confidence. Returns null, not an empty component, so that no empty tooltip opens. */
export const renderMatchingFields = (matchingFields?: MatchingField[] | null): ReactNode => {
  const visibleMatchingFields = matchingFields?.filter(isVisibleMatchingField);
  return visibleMatchingFields?.length ? <WfoMatchingFields matchingFields={visibleMatchingFields} /> : null;
};
