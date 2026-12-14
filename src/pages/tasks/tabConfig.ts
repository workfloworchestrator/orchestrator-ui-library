import { WfoProcessListTab } from '@/components';
import { ProcessDoneStatuses } from '@/types';

export enum WfoTasksListTabType {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

export const defaultTasksListTabs: WfoProcessListTab<WfoTasksListTabType>[] = [
  {
    id: WfoTasksListTabType.ACTIVE,
    translationKey: 'active',
    statuses: ProcessDoneStatuses,
    excludeStatuses: true,
  },
  {
    id: WfoTasksListTabType.COMPLETED,
    translationKey: 'completed',
    statuses: ProcessDoneStatuses,
  },
];
