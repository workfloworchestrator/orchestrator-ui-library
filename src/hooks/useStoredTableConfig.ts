import { useCallback, useMemo } from 'react';

import { useTranslations } from 'next-intl';

import { ToastTypes } from '@/types';

import type { StoredTableConfig } from '../components';
import { getTableConfigFromLocalStorage, setTableConfigToLocalStorage } from '../components';
import { getDefaultTableConfig } from '../utils/getDefaultTableConfig';
import { migrateStoredHiddenColumns } from '../utils/migrateStoredHiddenColumns';
import { useShowToastMessage } from './useShowToastMessage';

export const useStoredTableConfig = <T>(localeStorageKey: string, legacyLocalStorageKey?: string) => {
  const { showToastMessage } = useShowToastMessage();
  const t = useTranslations('errors');
  const tableConfig: StoredTableConfig<T> = useMemo(
    () => getDefaultTableConfig<T>(localeStorageKey),
    [localeStorageKey],
  );

  // Once the legacy settings are copied under the key, a marker keeps the legacy key from being read again,
  // so a reset to the defaults is not undone by the old settings.
  const migrateLegacyTableConfig = useCallback((): StoredTableConfig<T> | undefined => {
    const migrationMarkerKey = `${localeStorageKey}.migratedFromLegacy`;
    if (!legacyLocalStorageKey || typeof window === 'undefined' || localStorage.getItem(migrationMarkerKey) !== null) {
      return undefined;
    }
    const legacyConfig = getTableConfigFromLocalStorage<T>(legacyLocalStorageKey);
    if (!legacyConfig) {
      return undefined;
    }
    const migratedConfig = {
      ...legacyConfig,
      hiddenColumns: migrateStoredHiddenColumns<T>(localeStorageKey, legacyConfig.hiddenColumns),
    };
    setTableConfigToLocalStorage(localeStorageKey, migratedConfig);
    localStorage.setItem(migrationMarkerKey, 'true');
    return migratedConfig;
  }, [localeStorageKey, legacyLocalStorageKey]);

  const getStoredTableConfig = useCallback((): StoredTableConfig<T> | undefined => {
    try {
      const storedConfig = getTableConfigFromLocalStorage<T>(localeStorageKey) ?? migrateLegacyTableConfig();
      if (storedConfig) {
        tableConfig.hiddenColumns = migrateStoredHiddenColumns<T>(localeStorageKey, storedConfig.hiddenColumns);
        tableConfig.selectedPageSize = storedConfig.selectedPageSize;
        tableConfig.advancedNestedSearch = storedConfig.advancedNestedSearch;
      }
      return tableConfig;
    } catch {
      showToastMessage(ToastTypes.ERROR, t('retrieve_stored_settings'), t('retrieve_stored_settings_title'));
      return tableConfig;
    }
    // Adding toastMessage to the dependency array here will result in an infinite loop in code calling the useStoredTableConfig hook
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localeStorageKey, migrateLegacyTableConfig, tableConfig]);

  return getStoredTableConfig;
};
