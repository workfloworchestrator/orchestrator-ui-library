import React from 'react';

import { render, screen } from '@testing-library/react';

import { WfoWorkflowsLegacyListPage } from './WfoWorkflowsLegacyListPage';
import { WfoWorkflowsListPage } from './WfoWorkflowsListPage';
import { WfoWorkflowsStructuredSearchListPage } from './WfoWorkflowsStructuredSearchListPage';

const mockUseIsOrchestratorCoreVersionSupported = jest.fn();

jest.mock('@/hooks', () => ({
  ...jest.requireActual('@/hooks'),
  useIsOrchestratorCoreVersionSupported: (...args: unknown[]) => mockUseIsOrchestratorCoreVersionSupported(...args),
}));

jest.mock('./WfoWorkflowsStructuredSearchListPage', () => ({
  WfoWorkflowsStructuredSearchListPage: jest.fn(),
}));

jest.mock('./WfoWorkflowsLegacyListPage', () => ({
  WfoWorkflowsLegacyListPage: jest.fn(),
}));

const mockVersionSupport = (isSupported: boolean, isLoading: boolean) =>
  mockUseIsOrchestratorCoreVersionSupported.mockReturnValue({ isSupported, isLoading });

describe('WfoWorkflowsListPage', () => {
  beforeEach(() => {
    (WfoWorkflowsStructuredSearchListPage as jest.Mock).mockImplementation(() => (
      <div data-testid="structured-search-list-page" />
    ));
    (WfoWorkflowsLegacyListPage as jest.Mock).mockImplementation(() => <div data-testid="legacy-list-page" />);
  });

  it('renders only the structured search list page when the version is supported', () => {
    mockVersionSupport(true, false);

    render(<WfoWorkflowsListPage />);

    expect(screen.getByTestId('structured-search-list-page')).toBeInTheDocument();
    expect(screen.queryByTestId('legacy-list-page')).not.toBeInTheDocument();
    expect(mockUseIsOrchestratorCoreVersionSupported).toHaveBeenCalledWith('5.8.0');
  });

  it('renders only the legacy list page when the version is not supported', () => {
    mockVersionSupport(false, false);

    render(<WfoWorkflowsListPage />);

    expect(screen.getByTestId('legacy-list-page')).toBeInTheDocument();
    expect(screen.queryByTestId('structured-search-list-page')).not.toBeInTheDocument();
  });

  it('renders neither page while the version is loading', () => {
    mockVersionSupport(false, true);

    render(<WfoWorkflowsListPage />);

    expect(screen.queryByTestId('structured-search-list-page')).not.toBeInTheDocument();
    expect(screen.queryByTestId('legacy-list-page')).not.toBeInTheDocument();
  });

  it('passes overrideDefaultTableColumns to the structured page only', () => {
    const overrideDefaultTableColumns = jest.fn();

    mockVersionSupport(true, false);
    render(<WfoWorkflowsListPage overrideDefaultTableColumns={overrideDefaultTableColumns} />);

    expect((WfoWorkflowsStructuredSearchListPage as jest.Mock).mock.calls[0][0]).toEqual({
      overrideDefaultTableColumns,
    });

    mockVersionSupport(false, false);
    render(<WfoWorkflowsListPage overrideDefaultTableColumns={overrideDefaultTableColumns} />);

    expect((WfoWorkflowsLegacyListPage as jest.Mock).mock.calls[0][0]).toEqual({});
  });
});
