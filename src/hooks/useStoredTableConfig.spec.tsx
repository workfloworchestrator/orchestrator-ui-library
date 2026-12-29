import { renderHook } from '@testing-library/react';

import { getTableConfigFromLocalStorage } from '../components/WfoTable/utils/tableConfigPersistence';
import { useStoredTableConfig } from './useStoredTableConfig';

jest.mock('../components/WfoTable/utils/tableConfigPersistence', () => ({
  ...jest.requireActual('../components/WfoTable/utils/tableConfigPersistence'),
  getTableConfigFromLocalStorage: jest.fn(),
}));

jest.mock('./useShowToastMessage', () => ({
  useShowToastMessage: () => ({ showToastMessage: jest.fn() }),
}));

jest.mock('next-intl', () => ({
  useTranslations: () => (translationKey: string) => translationKey,
}));

const mockGetTableConfigFromLocalStorage = jest.mocked(getTableConfigFromLocalStorage);

const STRUCTURED_SEARCH_KEY = 'activeProcessesStructuredSearchListTable';
const LEGACY_KEY = 'activeProcessesListTable';
const MIGRATION_MARKER_KEY = `${STRUCTURED_SEARCH_KEY}.migratedFromLegacy`;

const defaultHiddenColumns = ['product.name', 'customer.fullname', 'assignee', 'processId', 'startedAt'];

const mockStoredSettings = (settingsByKey: Record<string, unknown>) =>
  mockGetTableConfigFromLocalStorage.mockImplementation(
    (storageKey: string) => settingsByKey[storageKey] as ReturnType<typeof getTableConfigFromLocalStorage>,
  );

const readStoredJson = (storageKey: string) => JSON.parse(localStorage.getItem(storageKey) ?? 'null');

describe('useStoredTableConfig', () => {
  beforeEach(() => {
    mockGetTableConfigFromLocalStorage.mockReset();
    localStorage.clear();
  });

  it('uses the settings saved under the key as they are and does not read the legacy key', () => {
    mockStoredSettings({
      [STRUCTURED_SEARCH_KEY]: { hiddenColumns: ['assignee'], selectedPageSize: 50 },
      [LEGACY_KEY]: { hiddenColumns: ['productName'], selectedPageSize: 10 },
    });

    const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
    const storedTableConfig = result.current();

    expect(storedTableConfig?.hiddenColumns).toEqual(['assignee']);
    expect(storedTableConfig?.selectedPageSize).toEqual(50);
    expect(mockGetTableConfigFromLocalStorage).not.toHaveBeenCalledWith(LEGACY_KEY);
  });

  it('falls back to the legacy key and translates its hidden columns', () => {
    mockStoredSettings({
      [LEGACY_KEY]: { hiddenColumns: ['productName', 'customer'], selectedPageSize: 25 },
    });

    const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
    const storedTableConfig = result.current();

    expect(storedTableConfig?.hiddenColumns).toEqual(['product.name', 'customer.fullname']);
    expect(storedTableConfig?.selectedPageSize).toEqual(25);
  });

  it('gives the defaults of the key when nothing is saved under either key', () => {
    mockStoredSettings({});

    const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
    const storedTableConfig = result.current();

    expect(storedTableConfig?.hiddenColumns).toEqual(defaultHiddenColumns);
  });

  it('behaves as before without a legacy key', () => {
    mockStoredSettings({
      [LEGACY_KEY]: { hiddenColumns: ['productName'], selectedPageSize: 10 },
    });

    const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY));
    const storedTableConfig = result.current();

    expect(storedTableConfig?.hiddenColumns).toEqual(defaultHiddenColumns);
    expect(mockGetTableConfigFromLocalStorage).toHaveBeenCalledTimes(1);
    expect(mockGetTableConfigFromLocalStorage).toHaveBeenCalledWith(STRUCTURED_SEARCH_KEY);
  });

  describe('migrating the legacy settings', () => {
    const legacySettings = { hiddenColumns: ['productName', 'customer'], selectedPageSize: 25 };

    it('persists the migrated settings under the key and sets the marker on the first read', () => {
      mockStoredSettings({ [LEGACY_KEY]: legacySettings });

      const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
      result.current();

      expect(readStoredJson(STRUCTURED_SEARCH_KEY)).toEqual({
        hiddenColumns: ['product.name', 'customer.fullname'],
        selectedPageSize: 25,
      });
      expect(localStorage.getItem(MIGRATION_MARKER_KEY)).not.toBeNull();
    });

    it('does not read the legacy key again after the settings under the key were cleared', () => {
      mockStoredSettings({ [LEGACY_KEY]: legacySettings });
      const { result: firstResult } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
      firstResult.current();
      localStorage.removeItem(STRUCTURED_SEARCH_KEY);
      mockGetTableConfigFromLocalStorage.mockClear();

      const { result: secondResult } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
      const storedTableConfig = secondResult.current();

      expect(storedTableConfig?.hiddenColumns).toEqual(defaultHiddenColumns);
      expect(mockGetTableConfigFromLocalStorage).not.toHaveBeenCalledWith(LEGACY_KEY);
    });

    it('never rewrites the legacy key', () => {
      localStorage.setItem(LEGACY_KEY, JSON.stringify(legacySettings));
      mockStoredSettings({ [LEGACY_KEY]: legacySettings });

      const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
      result.current();

      expect(readStoredJson(LEGACY_KEY)).toEqual(legacySettings);
    });

    it('writes no marker and no settings without a legacy key', () => {
      mockStoredSettings({ [LEGACY_KEY]: legacySettings });

      const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY));
      result.current();

      expect(localStorage.getItem(MIGRATION_MARKER_KEY)).toBeNull();
      expect(localStorage.getItem(STRUCTURED_SEARCH_KEY)).toBeNull();
    });

    it('writes no marker when nothing is saved under the legacy key', () => {
      mockStoredSettings({});

      const { result } = renderHook(() => useStoredTableConfig(STRUCTURED_SEARCH_KEY, LEGACY_KEY));
      result.current();

      expect(localStorage.getItem(MIGRATION_MARKER_KEY)).toBeNull();
      expect(localStorage.getItem(STRUCTURED_SEARCH_KEY)).toBeNull();
    });
  });
});
