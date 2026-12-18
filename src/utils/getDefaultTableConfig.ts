import {
  ACTIVE_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY,
  ACTIVE_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  ACTIVE_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY,
  ACTIVE_TASKS_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY,
  COMPLETED_TASKS_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY,
  DEFAULT_PAGE_SIZE,
  METADATA_PRODUCT_BLOCKS_TABLE_LOCAL_STORAGE_KEY,
  METADATA_PRODUCT_TABLE_LOCAL_STORAGE_KEY,
  METADATA_RESOURCE_TYPES_TABLE_LOCAL_STORAGE_KEY,
  METADATA_SCHEDULES_LOCAL_STORAGE_KEY,
  METADATA_TASKS_TABLE_LOCAL_STORAGE_KEY,
  METADATA_WORKFLOWS_TABLE_LOCAL_STORAGE_KEY,
  SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY,
} from '@/components';
import type { StoredTableConfig } from '@/components';
import { ProcessListItem, ProcessStructuredSearchListItem } from '@/components';
import { SubscriptionSearchListItem } from '@/components/WfoSubscriptionsList';
import {
  ProductBlockDefinition,
  ProductDefinition,
  ResourceTypeDefinition,
  ScheduledTaskDefinition,
  WorkflowDefinition,
} from '@/types';

function getTableConfig<T>(
  hiddenColumns: (keyof T)[] = [],
  selectedPageSize = DEFAULT_PAGE_SIZE,
): StoredTableConfig<T> {
  return {
    selectedPageSize,
    hiddenColumns,
  };
}

export const getDefaultTableConfig = <T>(storageKey: string) => {
  switch (storageKey) {
    case METADATA_PRODUCT_BLOCKS_TABLE_LOCAL_STORAGE_KEY: {
      const productBlockColumns: (keyof ProductBlockDefinition)[] = [
        'productBlockId',
        'status',
        'endDate',
        'createdAt',
      ];
      return getTableConfig<T>(productBlockColumns as (keyof T)[]);
    }
    case METADATA_RESOURCE_TYPES_TABLE_LOCAL_STORAGE_KEY: {
      const resourceTypeColumns: (keyof ResourceTypeDefinition)[] = ['resourceTypeId'];
      return getTableConfig<T>(resourceTypeColumns as (keyof T)[]);
    }
    case METADATA_PRODUCT_TABLE_LOCAL_STORAGE_KEY: {
      const productColumns: (keyof ProductDefinition)[] = ['productId', 'createdAt'];
      return getTableConfig<T>(productColumns as (keyof T)[]);
    }
    case METADATA_WORKFLOWS_TABLE_LOCAL_STORAGE_KEY: {
      const workflowColumns: (keyof WorkflowDefinition)[] = ['workflowId', 'createdAt'];
      return getTableConfig<T>(workflowColumns as (keyof T)[]);
    }
    case METADATA_TASKS_TABLE_LOCAL_STORAGE_KEY: {
      const taskColumns: (keyof WorkflowDefinition)[] = ['workflowId', 'createdAt'];
      return getTableConfig<T>(taskColumns as (keyof T)[]);
    }
    case METADATA_SCHEDULES_LOCAL_STORAGE_KEY: {
      const scheduleColumns: (keyof ScheduledTaskDefinition)[] = ['id'];
      return getTableConfig<T>(scheduleColumns as (keyof T)[]);
    }
    case ACTIVE_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const activeProcessColumns: (keyof ProcessListItem)[] = [
        'productName',
        'customer',
        'assignee',
        'processId',
        'startedAt',
      ];
      return getTableConfig<T>(activeProcessColumns as (keyof T)[]);
    }
    case COMPLETED_PROCESSES_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const completedProcessColumns: (keyof ProcessListItem)[] = [
        'lastStep',
        'productName',
        'customer',
        'assignee',
        'processId',
        'startedAt',
      ];
      return getTableConfig<T>(completedProcessColumns as (keyof T)[]);
    }
    case ACTIVE_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const activeTasksColumns: (keyof ProcessListItem)[] = [
        'assignee',
        'workflowTarget',
        'productName',
        'customer',
        'processId',
      ];
      return getTableConfig<T>(activeTasksColumns as (keyof T)[]);
    }
    case COMPLETED_TASKS_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const completedTasksColumns: (keyof ProcessListItem)[] = [
        'assignee',
        'workflowTarget',
        'productName',
        'customer',
        'processId',
      ];
      return getTableConfig<T>(completedTasksColumns as (keyof T)[]);
    }
    case ACTIVE_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const activeProcessColumns: (keyof ProcessStructuredSearchListItem)[] = [
        'product.name',
        'customer.fullname',
        'assignee',
        'processId',
        'startedAt',
      ];
      return getTableConfig<T>(activeProcessColumns as (keyof T)[]);
    }
    case COMPLETED_PROCESSES_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const completedProcessColumns: (keyof ProcessStructuredSearchListItem)[] = [
        'lastStep',
        'product.name',
        'customer.fullname',
        'assignee',
        'processId',
        'startedAt',
      ];
      return getTableConfig<T>(completedProcessColumns as (keyof T)[]);
    }
    case ACTIVE_TASKS_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const activeTasksColumns: (keyof ProcessStructuredSearchListItem)[] = [
        'assignee',
        'workflowTarget',
        'product.name',
        'customer.fullname',
        'processId',
      ];
      return getTableConfig<T>(activeTasksColumns as (keyof T)[]);
    }
    case COMPLETED_TASKS_STRUCTURED_SEARCH_LIST_TABLE_LOCAL_STORAGE_KEY: {
      const completedTasksColumns: (keyof ProcessStructuredSearchListItem)[] = [
        'assignee',
        'workflowTarget',
        'product.name',
        'customer.fullname',
        'processId',
      ];
      return getTableConfig<T>(completedTasksColumns as (keyof T)[]);
    }
    case SUBSCRIPTIONS_TABLE_LOCAL_STORAGE_KEY: {
      const subscriptionColumns: (keyof SubscriptionSearchListItem)[] = [
        'product.name',
        'customer.fullname',
        'metadata',
      ];
      return getTableConfig<T>(subscriptionColumns as (keyof T)[]);
    }
    default:
      return getTableConfig();
  }
};
