import { WfoProcessStructuredSearchListTab } from '@/components';
import { ProcessDoneStatuses } from '@/types';

export enum WfoWorkflowsListTabType {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

export const defaultWorkflowsStructuredSearchListTabs: WfoProcessStructuredSearchListTab<WfoWorkflowsListTabType>[] = [
  {
    id: WfoWorkflowsListTabType.ACTIVE,
    translationKey: 'active',
    statuses: ProcessDoneStatuses,
    excludeStatuses: true,
  },
  {
    id: WfoWorkflowsListTabType.COMPLETED,
    translationKey: 'completed',
    statuses: ProcessDoneStatuses,
  },
];
