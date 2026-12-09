import { useEffect, useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import { useShowToastMessage } from '@/hooks';
import { getErrorDetail, isRecord } from '@/rtk';
import type { GraphqlSearchPayload, GraphqlSearchResponse } from '@/rtk/graphqlSearch';
import { ToastTypes } from '@/types';
import { getCsvFileNameWithDate, initiateCsvFileDownload } from '@/utils';

import {
  type GraphqlSearchPageFetcher,
  fetchGraphqlSearchExport,
  getGraphqlSearchExportTruncation,
} from './graphqlSearchExport';

const getGraphqlErrorMessage = (errors: unknown[]): string | undefined => {
  const getMessage = (error: unknown) =>
    isRecord(error) && typeof error.message === 'string' ? error.message : undefined;
  return errors.map(getMessage).filter(Boolean).join('\n') || undefined;
};

const getExportErrorMessage = (error: unknown): string | undefined => {
  if (error instanceof Error) {
    return error.message;
  }
  return Array.isArray(error) ? getGraphqlErrorMessage(error) : getErrorDetail(error, true);
};

type CsvExportTableColumns<Row> = {
  [Property in keyof Row]?: {
    label?: string;
    searchPath?: string;
    renderCsv?: (cellValue: Row[Property], row: Row) => unknown;
  };
};

type TableCsvExportColumn<Row extends object> = {
  property: keyof Row;
  label: string;
  renderCsv?: (cellValue: Row[keyof Row], row: Row) => unknown;
};

type UseTableCsvExportOptions<Row extends object, Payload extends GraphqlSearchPayload, Node> = {
  searchPayload: Payload;
  fetchPage: GraphqlSearchPageFetcher<Payload, Node>;
  mapResponse: (response: GraphqlSearchResponse<Node>) => Row[];
  tableColumns: CsvExportTableColumns<Row>;
  hiddenColumns?: readonly (keyof Row)[];
  fileName: string;
};

const SCORE_COLUMN = 'score';

// A column without a searchPath is not part of the payload columns, so it is exported whenever it is visible.
const getCsvColumns = <Row extends object>(
  {
    tableColumns,
    hiddenColumns = [],
  }: Pick<UseTableCsvExportOptions<Row, GraphqlSearchPayload, unknown>, 'tableColumns' | 'hiddenColumns'>,
  searchPayload: Pick<GraphqlSearchPayload, 'columns'>,
): TableCsvExportColumn<Row>[] => {
  type Column = keyof Row & string;
  const isExported = (column: Column) =>
    column !== SCORE_COLUMN
    && !hiddenColumns.some((hiddenColumn) => hiddenColumn === column)
    && (!tableColumns[column]?.searchPath || searchPayload.columns.includes(column));

  return (Object.keys(tableColumns) as Column[]).filter(isExported).map((column) => ({
    property: column,
    label: tableColumns[column]?.label ?? column,
    renderCsv: tableColumns[column]?.renderCsv as TableCsvExportColumn<Row>['renderCsv'],
  }));
};

const useIsMountedRef = () => {
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return isMountedRef;
};

export const useTableCsvExport = <Row extends object, Payload extends GraphqlSearchPayload, Node>({
  searchPayload,
  fetchPage,
  mapResponse,
  tableColumns,
  hiddenColumns,
  fileName,
}: UseTableCsvExportOptions<Row, Payload, Node>) => {
  const tError = useTranslations('errors');
  const { showToastMessage } = useShowToastMessage();
  const [isExporting, setIsExporting] = useState(false);
  const isMountedRef = useIsMountedRef();

  const exportData = async () => {
    setIsExporting(true);
    try {
      const response = await fetchGraphqlSearchExport(searchPayload, fetchPage);
      const rows = mapResponse(response);
      if (!rows.length) {
        return;
      }
      const truncation = getGraphqlSearchExportTruncation(response, rows.length);
      if (truncation) {
        showToastMessage(
          ToastTypes.ERROR,
          tError('notAllResultsExported', truncation),
          tError('notAllResultsExportedTitle'),
        );
      }
      const columns = getCsvColumns({ tableColumns, hiddenColumns }, searchPayload);
      const csvRows = rows.map((row) =>
        Object.fromEntries(
          columns.map(({ label, property, renderCsv }) => [label, renderCsv?.(row[property], row) ?? row[property]]),
        ),
      );
      initiateCsvFileDownload(
        csvRows,
        columns.map(({ label }) => label),
        getCsvFileNameWithDate(fileName),
      );
    } catch (error) {
      showToastMessage(ToastTypes.ERROR, getExportErrorMessage(error), tError('exportFailedTitle'));
    } finally {
      if (isMountedRef.current) {
        setIsExporting(false);
      }
    }
  };

  return { exportData, isExporting };
};
