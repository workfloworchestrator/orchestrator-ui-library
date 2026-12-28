import React from 'react';

import { NextIntlClientProvider } from 'next-intl';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WfoDataCell } from '@/components/WfoTable/WfoTable/WfoDataCell';
import type { MatchingField, MatchingFieldRetriever } from '@/types';

import messages from '../../messages/en-GB.json';
import { renderMatchingFields } from './WfoMatchingFields';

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

const renderTooltipContent = (matchingFields: MatchingField[] | null) =>
  render(
    <NextIntlClientProvider locale="en-GB" messages={messages}>
      {renderMatchingFields(matchingFields)}
    </NextIntlClientProvider>,
  );

const getMatchingFieldTexts = () => screen.getAllByRole('listitem').map((listItem) => listItem.textContent);

describe('renderMatchingFields', () => {
  it('labels a match on the search text with Search and a match on a filter with Filter', () => {
    renderTooltipContent([{ ...descriptionMatch, retriever: 'fuzzy' }, portSpeedMatch]);

    expect(getMatchingFieldTexts()).toEqual([
      'Search: subscription.description: IRB SP ah001a-jnx-okt-rg26-0a',
      'Filter: subscription.port_speed: 400000',
    ]);
    expect(screen.getByText('Search:').tagName).toBe('STRONG');
    expect(screen.getByText('Filter:').tagName).toBe('STRONG');
  });

  it.each(['semantic', 'hybrid'] as const)('labels a %s match with Search', (retriever) => {
    renderTooltipContent([{ ...descriptionMatch, retriever }]);

    expect(getMatchingFieldTexts()).toEqual(['Search: subscription.description: IRB SP ah001a-jnx-okt-rg26-0a']);
  });

  it('shows no label when the backend does not report the retriever', () => {
    renderTooltipContent([descriptionMatch, { ...portSpeedMatch, retriever: null }]);

    expect(getMatchingFieldTexts()).toEqual([
      'subscription.description: IRB SP ah001a-jnx-okt-rg26-0a',
      'subscription.port_speed: 400000',
    ]);
  });

  it('renders nothing without matching fields', () => {
    const { container } = renderTooltipContent(null);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(['fuzzy', 'semantic', 'hybrid'] as const)('hides a %s match without a highlight', (retriever) => {
    renderTooltipContent([
      { text: 'Node', path: 'subscription.node.name', highlightIndices: [], retriever },
      { text: 'Port', path: 'subscription.port.name', highlightIndices: null, retriever },
      portSpeedMatch,
    ]);

    expect(getMatchingFieldTexts()).toEqual(['Filter: subscription.port_speed: 400000']);
  });

  it.each([{ highlightIndices: [] }, { highlightIndices: null }])(
    'keeps a filter match with the highlight $highlightIndices',
    ({ highlightIndices }) => {
      renderTooltipContent([
        { text: '14', path: 'subscription.port.native_vlan', highlightIndices, retriever: 'structured' },
      ]);

      expect(getMatchingFieldTexts()).toEqual(['Filter: subscription.port.native_vlan: 14']);
    },
  );

  it.each([undefined, null, 'unknown' as MatchingFieldRetriever])(
    'shows a match without a highlight and with the retriever %s without a label',
    (retriever) => {
      renderTooltipContent([{ text: 'Node', path: 'subscription.node.name', highlightIndices: [], retriever }]);

      expect(getMatchingFieldTexts()).toEqual(['subscription.node.name: Node']);
    },
  );
});

describe('the confidence tooltip of a table cell', () => {
  const hiddenMatch: MatchingField = {
    text: 'Node',
    path: 'subscription.node.name',
    highlightIndices: [],
    retriever: 'hybrid',
  };

  const hoverConfidence = async (matchingFields: MatchingField[] | null) => {
    const user = userEvent.setup();
    render(
      <NextIntlClientProvider locale="en-GB" messages={messages}>
        <WfoDataCell customTooltip={renderMatchingFields(matchingFields)}>
          <span>67%</span>
        </WfoDataCell>
      </NextIntlClientProvider>,
    );
    await user.hover(screen.getByText('67%'));
  };

  it('opens when a line is visible', async () => {
    await hoverConfidence([hiddenMatch, portSpeedMatch]);

    expect(await screen.findByRole('listitem')).toHaveTextContent('Filter: subscription.port_speed: 400000');
  });

  it.each([{ matchingFields: [hiddenMatch] }, { matchingFields: [] }, { matchingFields: null }])(
    'does not open without a visible line: $matchingFields',
    async ({ matchingFields }) => {
      await hoverConfidence(matchingFields);

      // Longer than the 250 ms after which WfoTooltip opens
      await act(() => new Promise((resolve) => setTimeout(resolve, 400)));

      expect(screen.getByText('67%').parentElement).not.toHaveAttribute('data-popup-open');
    },
  );
});
