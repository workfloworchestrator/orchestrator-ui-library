import React from 'react';

import { render, screen } from '@testing-library/react';

import { WfoTasksLegacyListPage } from './WfoTasksLegacyListPage';
import { WfoTasksListPage } from './WfoTasksListPage';
import { WfoTasksStructuredSearchListPage } from './WfoTasksStructuredSearchListPage';

const mockUseIsOrchestratorCoreVersionSupported = jest.fn();

jest.mock('@/hooks', () => ({
  ...jest.requireActual('@/hooks'),
  useIsOrchestratorCoreVersionSupported: (...args: unknown[]) => mockUseIsOrchestratorCoreVersionSupported(...args),
}));

jest.mock('./WfoTasksStructuredSearchListPage', () => ({
  WfoTasksStructuredSearchListPage: jest.fn(),
}));

jest.mock('./WfoTasksLegacyListPage', () => ({
  WfoTasksLegacyListPage: jest.fn(),
}));

const mockVersionSupport = (isSupported: boolean, isLoading: boolean) =>
  mockUseIsOrchestratorCoreVersionSupported.mockReturnValue({ isSupported, isLoading });

describe('WfoTasksListPage', () => {
  beforeEach(() => {
    (WfoTasksStructuredSearchListPage as jest.Mock).mockImplementation(() => (
      <div data-testid="structured-search-list-page" />
    ));
    (WfoTasksLegacyListPage as jest.Mock).mockImplementation(() => <div data-testid="legacy-list-page" />);
  });

  it('renders only the structured search list page when the version is supported', () => {
    mockVersionSupport(true, false);

    render(<WfoTasksListPage />);

    expect(screen.getByTestId('structured-search-list-page')).toBeInTheDocument();
    expect(screen.queryByTestId('legacy-list-page')).not.toBeInTheDocument();
    expect(mockUseIsOrchestratorCoreVersionSupported).toHaveBeenCalledWith('5.7.0');
  });

  it('renders only the legacy list page when the version is not supported', () => {
    mockVersionSupport(false, false);

    render(<WfoTasksListPage />);

    expect(screen.getByTestId('legacy-list-page')).toBeInTheDocument();
    expect(screen.queryByTestId('structured-search-list-page')).not.toBeInTheDocument();
  });

  it('renders neither page while the version is loading', () => {
    mockVersionSupport(false, true);

    render(<WfoTasksListPage />);

    expect(screen.queryByTestId('structured-search-list-page')).not.toBeInTheDocument();
    expect(screen.queryByTestId('legacy-list-page')).not.toBeInTheDocument();
  });

  it('passes overrideDefaultTableColumns to the structured page only', () => {
    const overrideDefaultTableColumns = jest.fn();

    mockVersionSupport(true, false);
    render(<WfoTasksListPage overrideDefaultTableColumns={overrideDefaultTableColumns} />);

    expect((WfoTasksStructuredSearchListPage as jest.Mock).mock.calls[0][0]).toEqual({
      overrideDefaultTableColumns,
    });

    mockVersionSupport(false, false);
    render(<WfoTasksListPage overrideDefaultTableColumns={overrideDefaultTableColumns} />);

    expect((WfoTasksLegacyListPage as jest.Mock).mock.calls[0][0]).toEqual({});
  });
});
