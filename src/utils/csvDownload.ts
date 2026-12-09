import { TranslationValues } from 'next-intl';

import { MAXIMUM_ITEMS_FOR_BULK_FETCHING } from '@/configuration';
import { GraphQLPageInfo, ToastTypes } from '@/types';

import { toObjectWithSerializedValues } from './toObjectWithSerializedValues';
import { toObjectWithSortedKeys } from './toObjectWithSortedKeys';

const FORMULA_PREFIX = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^[+-]?\d+(\.\d+)?$/;

// Spreadsheets evaluate a cell that starts with one of FORMULA_PREFIX as a formula, also when it is quoted.
// A leading quote makes them show it as text. Quotes in a value are doubled so it stays in its own cell.
const isInvalidDate = (value: unknown) => value instanceof Date && Number.isNaN(value.getTime());

// String(date) writes a timezone-dependent text, so a date is written as ISO 8601 in UTC. An invalid date has no
// ISO form and leaves the cell empty.
const toCsvText = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value));

const toCsvValue = (value: unknown): string => {
  if (value === null || isInvalidDate(value)) {
    return '';
  }
  const text = toCsvText(value);
  const safeText = FORMULA_PREFIX.test(text) && !PLAIN_NUMBER.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
};

function toCsvFileContent<T extends object>(data: T[]): string {
  const headers = Object.keys(data[0]).join(';');
  const rows = data.map((row) => Object.values(row).map(toCsvValue).join(';').split('\n').join(' '));
  return [headers, ...rows].join('\n');
}

function startCsvDownload(csvFileContent: string, fileName: string) {
  const blob = new Blob([csvFileContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function totalItemsExceedMaximumItemsForBulkFetching(totalItems?: number | null) {
  return (totalItems ?? 0) > MAXIMUM_ITEMS_FOR_BULK_FETCHING;
}

// This function should be used when the data is mapped and ready to be exported
export function initiateCsvFileDownload<T extends object>(data: T[], keyOrder: string[], fileName: string) {
  const dataForExport = data.map((dataRow) => toObjectWithSortedKeys(toObjectWithSerializedValues(dataRow), keyOrder));

  const csvFileContent = toCsvFileContent(dataForExport);
  startCsvDownload(csvFileContent, fileName);
}

export const getCsvFileNameWithDate = (fileNameWithoutExtension: string) => {
  const date = new Date();
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate();

  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return `${fileNameWithoutExtension}_${year}-${month}-${day}-${hour}${minute}${second}.csv`;
};

// This async function should be used when the exported data needs to be fetched from somewhere else
export const csvDownloadHandler =
  <T extends object, U extends object>(
    dataFetchFunction: () => Promise<T | undefined>,
    dataMapper: (data: T) => U[],
    pageInfoMapper: (data: T) => GraphQLPageInfo,
    keyOrder: string[],
    filename: string,
    addToastFunction: (type: ToastTypes, text: string, title: string) => void,
    translationFunction: (translationKey: string, variables?: TranslationValues) => string,
  ) =>
  async () => {
    const fetchResult: T | undefined = await dataFetchFunction();

    if (!fetchResult) {
      return;
    }

    const data = dataMapper(fetchResult);
    const pageInfo = pageInfoMapper(fetchResult);

    if (totalItemsExceedMaximumItemsForBulkFetching(pageInfo.totalItems)) {
      addToastFunction(
        ToastTypes.ERROR,
        translationFunction('notAllResultsExported', {
          totalResults: pageInfo.totalItems,
          maximumExportedResults: MAXIMUM_ITEMS_FOR_BULK_FETCHING,
        }),
        translationFunction('notAllResultsExportedTitle'),
      );
    }

    initiateCsvFileDownload(data, keyOrder, filename);
  };
