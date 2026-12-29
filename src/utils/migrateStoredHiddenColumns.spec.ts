import {
  ACTIVE_TASKS_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  METADATA_TASKS_TABLE_LOCAL_STORAGE_KEY,
  SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY,
} from '@/components/WfoTable/utils/constants';

import { migrateStoredHiddenColumns } from './migrateStoredHiddenColumns';

describe('migrateStoredHiddenColumns()', () => {
  it.each([
    {
      name: 'all renamed subscription keys',
      key: SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY,
      stored: ['productName', 'tag', 'customerFullname', 'customerShortcode'],
      expected: ['product.name', 'product.tag', 'customer.fullname', 'customer.shortcode'],
    },
    {
      name: 'subscription keys that are already migrated, without duplicating them',
      key: SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY,
      stored: ['productName', 'product.name', 'customerFullname', 'metadata'],
      expected: ['product.name', 'customer.fullname', 'metadata'],
    },
    {
      name: 'subscription keys that were not renamed',
      key: SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY,
      stored: ['metadata', 'note'],
      expected: ['metadata', 'note'],
    },
    {
      name: 'workflows and tasks',
      key: COMPLETED_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
      stored: ['customer', 'customerAbbreviation', 'note'],
      expected: ['customer.fullname', 'customer.shortcode', 'note'],
    },
    {
      name: 'the active tasks as well',
      key: ACTIVE_TASKS_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
      stored: ['productName', 'tag'],
      expected: ['product.name', 'product.tag'],
    },
    {
      name: 'nothing for the legacy workflows list, which keeps its own names',
      key: COMPLETED_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY,
      stored: ['productName', 'customer'],
      expected: ['productName', 'customer'],
    },
    {
      name: 'nothing for tables that were not renamed',
      key: METADATA_TASKS_TABLE_LOCAL_STORAGE_KEY,
      stored: ['productName', 'customer'],
      expected: ['productName', 'customer'],
    },
  ])('translates the saved keys of $name', ({ key, stored, expected }) => {
    expect(migrateStoredHiddenColumns<Record<string, unknown>>(key, stored)).toEqual(expected);
  });
});
