import React from 'react';

import { NextIntlClientProvider } from 'next-intl';

import { render, screen } from '@testing-library/react';

import type { MatchingField } from '@/types';

import messages from '../../messages/en-GB.json';
import { WfoMatchingFields } from './WfoMatchingFields';

jest.mock('@/hooks', () => ({
  useOrchestratorTheme: () => ({ theme: { colors: {}, size: {}, font: { weight: {} } } }),
}));

const descriptionMatch: MatchingField = {
  text: 'IRB SP ah001a-jnx-okt-rg26-0a',
  path: 'subscription.description',
  highlightIndices: [[4, 6]],
};

const portSpeedMatch: MatchingField = {
  text: '400000',
  path: 'subscription.port_speed',
  highlightIndices: [[0, 6]],
  retriever: 'structured',
};

const renderMatchingFields = (matchingFields: MatchingField[] | null) =>
  render(
    <NextIntlClientProvider locale="en-GB" messages={messages}>
      <WfoMatchingFields matchingFields={matchingFields} />
    </NextIntlClientProvider>,
  );

const getMatchingFieldTexts = () => screen.getAllByRole('listitem').map((listItem) => listItem.textContent);

describe('WfoMatchingFields', () => {
  it('labels a match on the search text with Search and a match on a filter with Filter', () => {
    renderMatchingFields([{ ...descriptionMatch, retriever: 'fuzzy' }, portSpeedMatch]);

    expect(getMatchingFieldTexts()).toEqual([
      'Search: subscription.description: IRB SP ah001a-jnx-okt-rg26-0a',
      'Filter: subscription.port_speed: 400000',
    ]);
    expect(screen.getByText('Search:').tagName).toBe('STRONG');
    expect(screen.getByText('Filter:').tagName).toBe('STRONG');
  });

  it.each(['semantic', 'hybrid'] as const)('labels a %s match with Search', (retriever) => {
    renderMatchingFields([{ ...descriptionMatch, retriever }]);

    expect(getMatchingFieldTexts()).toEqual(['Search: subscription.description: IRB SP ah001a-jnx-okt-rg26-0a']);
  });

  it('shows no label when the backend does not report the retriever', () => {
    renderMatchingFields([descriptionMatch, { ...portSpeedMatch, retriever: null }]);

    expect(getMatchingFieldTexts()).toEqual([
      'subscription.description: IRB SP ah001a-jnx-okt-rg26-0a',
      'subscription.port_speed: 400000',
    ]);
  });

  it('renders nothing without matching fields', () => {
    const { container } = renderMatchingFields(null);

    expect(container).toBeEmptyDOMElement();
  });
});
