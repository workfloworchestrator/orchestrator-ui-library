import { useTranslations } from 'next-intl';

import type { WfoDataSorting } from '@/components/WfoTable/utils/columns';
import { useShowToastMessage } from '@/hooks';
import { TasksResponse, WorkflowsResponse, useLazyGetTasksQuery, useLazyGetWorkflowsQuery } from '@/rtk';
import { GraphQLPageInfo, GraphQLSort, GraphqlQueryVariables, TaskDefinition, WorkflowDefinition } from '@/types';
import { getConcatenatedResult, getQueryVariablesForExport } from '@/utils';
import { csvDownloadHandler, getCsvFileNameWithDate } from '@/utils/csvDownload';

import type { ListItem } from './WfoWorkflowDefinitionsList';

type WorkflowDefinitionExportItem = { productTags: string } & Pick<
  WorkflowDefinition,
  'workflowId' | 'name' | 'target' | 'description' | 'createdAt'
>;

// The old query sorts on its own field names: productTags is a tag of the products, and score is no field of it
const getSortField = (field: keyof ListItem) => {
  switch (field) {
    case 'productTags':
      return 'productTag';
    case 'score':
      return 'name';
    default:
      return field;
  }
};

// The export uses the old queries, which return every column and the products of a workflow or task
export const getWorkflowDefinitionsExportQueryVariables = <T extends WorkflowDefinition | TaskDefinition>(
  dataSorting: WfoDataSorting<ListItem>,
  pageSize: number,
  query: string,
): GraphqlQueryVariables<T> => ({
  first: pageSize,
  after: 0,
  sortBy: {
    field: getSortField(dataSorting.field),
    order: dataSorting.sortOrder,
  } as GraphQLSort<T>,
  query: query || undefined,
});

const mapToExportItems = ({ workflows }: WorkflowsResponse): WorkflowDefinitionExportItem[] =>
  workflows.map(({ workflowId, name, target, description, createdAt, products }) => ({
    workflowId,
    name,
    target,
    description,
    createdAt,
    productTags: getConcatenatedResult(products, ['tag']),
  }));

const mapTasksToExportItems = ({ tasks }: TasksResponse): WorkflowDefinitionExportItem[] =>
  tasks.map(({ workflowId, name, target, description, createdAt, products }) => ({
    workflowId,
    name,
    target,
    description,
    createdAt,
    productTags: getConcatenatedResult(products, ['tag']),
  }));

// The key order and the column labels come from the table, so the csv follows the table configuration
const getExportColumnKeys = (tableColumns: object): string[] =>
  Object.keys(tableColumns).filter((column) => column !== 'score');

const useExport = <Response extends { pageInfo: GraphQLPageInfo }>(
  fetch: () => Promise<Response | undefined>,
  mapResponse: (data: NonNullable<Response>) => WorkflowDefinitionExportItem[],
  tableColumns: object,
  fileName: string,
) => {
  const tError = useTranslations('errors');
  const { showToastMessage } = useShowToastMessage();

  const exportData = csvDownloadHandler(
    fetch,
    mapResponse,
    (data) => data.pageInfo,
    getExportColumnKeys(tableColumns),
    getCsvFileNameWithDate(fileName),
    showToastMessage,
    tError,
  );

  return exportData;
};

export const useWorkflowDefinitionsListExport = <Column extends { label?: string }>(
  isTask: boolean,
  tableColumns: Partial<Record<keyof ListItem, Column>>,
  dataSorting: WfoDataSorting<ListItem>,
  pageSize: number,
  query: string,
) => {
  const [getWorkflowsTrigger, { isFetching: isFetchingWorkflows }] = useLazyGetWorkflowsQuery();
  const [getTasksTrigger, { isFetching: isFetchingTasks }] = useLazyGetTasksQuery();

  const getQueryVariables = <T extends WorkflowDefinition | TaskDefinition>() =>
    getQueryVariablesForExport(getWorkflowDefinitionsExportQueryVariables<T>(dataSorting, pageSize, query));

  const exportWorkflows = useExport(
    () => getWorkflowsTrigger(getQueryVariables()).unwrap(),
    mapToExportItems,
    tableColumns,
    'Workflows',
  );
  const exportTasks = useExport(
    () => getTasksTrigger(getQueryVariables()).unwrap(),
    mapTasksToExportItems,
    tableColumns,
    'Tasks',
  );

  return isTask ?
      { exportData: exportTasks, isExporting: isFetchingTasks }
    : { exportData: exportWorkflows, isExporting: isFetchingWorkflows };
};
