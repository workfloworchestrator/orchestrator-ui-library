import React, { type ComponentProps } from 'react';

import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useEmbeddingEnabled } from '@/components/WfoTable/WfoStructuredSearchTable/utils';
import { RetrieverType } from '@/types';

import { WfoStructuredSearchTableOptionsMenu } from './WfoStructuredSearchTableOptionsMenu';

jest.mock('@/hooks', () => ({
  useWithOrchestratorTheme: () => ({}),
  useOrchestratorTheme: () => ({ theme: { size: { m: '12px' } } }),
}));

jest.mock('@/components/WfoTable/WfoStructuredSearchTable/utils', () => ({
  useEmbeddingEnabled: jest.fn(() => true),
}));

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

const clickInAct = (element: HTMLElement) =>
  act(async () => {
    fireEvent.click(element);
  });

const renderOptionsMenu = async (props: Partial<ComponentProps<typeof WfoStructuredSearchTableOptionsMenu>> = {}) => {
  const defaultProps = {
    onShowTableSettings: jest.fn(),
    advancedNestedSearch: true,
    onToggleAdvancedNestedSearch: jest.fn(),
    retrieverType: RetrieverType.Auto,
    onUpdateRetrieverType: jest.fn(),
  };
  const mergedProps = { ...defaultProps, ...props };
  render(<WfoStructuredSearchTableOptionsMenu {...mergedProps} />);
  await clickInAct(screen.getByRole('button', { name: 'options' }));
  return mergedProps;
};

describe('WfoStructuredSearchTableOptionsMenu', () => {
  beforeEach(() => {
    jest.mocked(useEmbeddingEnabled).mockReturnValue(true);
  });

  it.each([RetrieverType.Auto, RetrieverType.Fuzzy, RetrieverType.Semantic, RetrieverType.Hybrid])(
    'hides the retrieval menu entry when embeddings are disabled and the stored selection is %s',
    async (retrieverType) => {
      jest.mocked(useEmbeddingEnabled).mockReturnValue(false);
      await renderOptionsMenu({ retrieverType });

      expect(screen.getByText('tableSettings')).toBeInTheDocument();
      expect(screen.queryByText(/^retrieval:/)).not.toBeInTheDocument();
    },
  );

  it('offers all retrievers when the backend enables embedding support', async () => {
    await renderOptionsMenu();

    await clickInAct(screen.getByText('retrieval: retrieverAuto'));

    expect(await screen.findByText('retrieverAuto')).toBeInTheDocument();
    expect(screen.getByText('retrieverFuzzy')).toBeInTheDocument();
    expect(screen.getByText('retrieverSemantic')).toBeInTheDocument();
    expect(screen.getByText('retrieverHybrid')).toBeInTheDocument();
  });

  it('opens the table settings', async () => {
    const { onShowTableSettings } = await renderOptionsMenu();

    await clickInAct(screen.getByText('tableSettings'));

    expect(onShowTableSettings).toHaveBeenCalledTimes(1);
  });

  it('shows the advanced nested search setting as a checkbox reflecting its current value', async () => {
    await renderOptionsMenu({ advancedNestedSearch: false });

    expect(screen.getByRole('checkbox', { name: 'advancedNestedSearch' })).not.toBeChecked();
  });

  it('toggles the advanced nested search setting and keeps the menu open', async () => {
    const { onToggleAdvancedNestedSearch } = await renderOptionsMenu({ advancedNestedSearch: true });

    await clickInAct(screen.getByRole('checkbox', { name: 'advancedNestedSearch' }));
    expect(onToggleAdvancedNestedSearch).toHaveBeenCalledWith(false);

    expect(screen.getByText('tableSettings')).toBeInTheDocument();
  });

  it('shows the selected retriever and picks another one from the sub panel', async () => {
    const { onUpdateRetrieverType } = await renderOptionsMenu({ retrieverType: RetrieverType.Fuzzy });

    await clickInAct(screen.getByText('retrieval: retrieverFuzzy'));
    fireEvent.click(await screen.findByText('retrieverSemantic'));

    await waitFor(() => expect(onUpdateRetrieverType).toHaveBeenCalledWith(RetrieverType.Semantic));
  });

  it('only offers the CSV download and bulk edit mode when the table supports them', async () => {
    await renderOptionsMenu({
      bulkEdit: { isBulkEditAvailable: false, isBulkEditMode: false, handleToggleBulkEditMode: jest.fn() },
    });

    expect(screen.queryByText('downloadCsv')).not.toBeInTheDocument();
    expect(screen.queryByText('bulkEditMode')).not.toBeInTheDocument();
  });

  it('downloads the CSV and toggles the bulk edit mode', async () => {
    const onExportData = jest.fn();
    const handleToggleBulkEditMode = jest.fn();
    await renderOptionsMenu({
      onExportData,
      bulkEdit: { isBulkEditAvailable: true, isBulkEditMode: false, handleToggleBulkEditMode },
    });

    await clickInAct(screen.getByText('downloadCsv'));
    expect(onExportData).toHaveBeenCalledTimes(1);

    await clickInAct(screen.getByRole('button', { name: 'options' }));
    await clickInAct(screen.getByText('bulkEditMode'));
    expect(handleToggleBulkEditMode).toHaveBeenCalledWith(true);
  });
});
