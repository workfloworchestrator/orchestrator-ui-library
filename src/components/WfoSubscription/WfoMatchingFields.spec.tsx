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

const noHighlightMatch: MatchingField = {
  text: 'Node ledn005b-jnx-dev-rg5-1a',
  path: 'subscription.vc.saps.0.port.node.title',
  highlightIndices: [],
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

  it.each(['fuzzy', 'semantic', 'hybrid'] as const)(
    'only says there is no exact match for a %s match that has nothing to highlight',
    (retriever) => {
      renderMatchingFields([{ ...noHighlightMatch, retriever }]);

      expect(getMatchingFieldTexts()).toEqual(['Search: (No exact match)']);
    },
  );

  it('shows one line when several search matches have nothing to highlight', () => {
    renderMatchingFields([
      { ...noHighlightMatch, retriever: 'semantic' },
      { ...noHighlightMatch, path: 'subscription.note', retriever: 'semantic' },
    ]);

    expect(getMatchingFieldTexts()).toEqual(['Search: (No exact match)']);
  });

  it('leaves out a search match that has nothing to highlight next to one that has a highlight', () => {
    renderMatchingFields([
      { ...noHighlightMatch, retriever: 'semantic' },
      { ...descriptionMatch, retriever: 'semantic' },
    ]);

    expect(getMatchingFieldTexts()).toEqual(['Search: subscription.description: IRB SP ah001a-jnx-okt-rg26-0a']);
    expect(screen.queryByText('(No exact match)')).not.toBeInTheDocument();
  });

  it('shows the line for no exact match before the matches on a filter', () => {
    renderMatchingFields([portSpeedMatch, { ...noHighlightMatch, retriever: 'fuzzy' }]);

    expect(getMatchingFieldTexts()).toEqual(['Search: (No exact match)', 'Filter: subscription.port_speed: 400000']);
  });

  it('keeps a filter match that has nothing to highlight, which is still a match', () => {
    renderMatchingFields([
      { text: '14', path: 'subscription.port.native_vlan', highlightIndices: [], retriever: 'structured' },
    ]);

    expect(getMatchingFieldTexts()).toEqual(['Filter: subscription.port.native_vlan: 14']);
  });

  it('keeps a match that has nothing to highlight when the backend does not report the retriever', () => {
    renderMatchingFields([noHighlightMatch, { ...noHighlightMatch, path: 'subscription.note', retriever: null }]);

    expect(getMatchingFieldTexts()).toEqual([
      'subscription.vc.saps.0.port.node.title: Node ledn005b-jnx-dev-rg5-1a',
      'subscription.note: Node ledn005b-jnx-dev-rg5-1a',
    ]);
  });

  it('renders nothing without matching fields', () => {
    const { container } = renderMatchingFields(null);

    expect(container).toBeEmptyDOMElement();
  });
});
