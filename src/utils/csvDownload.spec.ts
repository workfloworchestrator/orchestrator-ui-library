import { PaginatedSearchResults } from '@/types';

import { getSearchExportTruncation, initiateCsvFileDownload } from './csvDownload';

const getExportResult = (hasNextPage: boolean, totalItems?: number): PaginatedSearchResults => ({
  data: [],
  cursor: totalItems === undefined ? null : { total_items: totalItems, start_cursor: 0, end_cursor: 999 },
  page_info: { has_next_page: hasNextPage, next_page_cursor: null },
  search_metadata: { search_type: null, description: null },
});

describe('getSearchExportTruncation()', () => {
  it('returns undefined when all results were exported', () => {
    expect(getSearchExportTruncation(getExportResult(false, 250), 250)).toBeUndefined();
  });

  it('returns the total and exported counts when the export was cut off', () => {
    expect(getSearchExportTruncation(getExportResult(true, 4321), 1000)).toEqual({
      totalResults: 4321,
      maximumExportedResults: 1000,
    });
  });

  it('falls back to the exported count when the total is unknown', () => {
    expect(getSearchExportTruncation(getExportResult(true), 1000)).toEqual({
      totalResults: 1000,
      maximumExportedResults: 1000,
    });
  });
});

describe('initiateCsvFileDownload()', () => {
  let exportedBlob: Blob | undefined;

  beforeEach(() => {
    exportedBlob = undefined;
    URL.createObjectURL = (blob: Blob) => {
      exportedBlob = blob;
      return 'blob:export';
    };
    URL.revokeObjectURL = () => undefined;
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });

  // jsdom's Blob has no text(), FileReader reads it
  const readBlob = (blob: Blob) =>
    new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(blob);
    });

  const exportRows = async (rows: object[]) => {
    initiateCsvFileDownload(rows, Object.keys(rows[0]), 'export');
    return exportedBlob && (await readBlob(exportedBlob)).split('\n');
  };

  it('writes a header line and a quoted line per row', async () => {
    expect(await exportRows([{ name: 'node-1', count: 3, note: null }])).toEqual(['name;count;note', '"node-1";"3";']);
  });

  it.each(['=HYPERLINK("http://evil","x")', '+1+cmd', '-2+3', '@SUM(A1)', '\tcmd', '\rcmd'])(
    'prefixes a quote to %p so a spreadsheet does not evaluate it as a formula',
    async (value) => {
      const [, row] = (await exportRows([{ description: value }])) ?? [];

      expect(row.startsWith(`"'${value[0]}`)).toBe(true);
    },
  );

  it('keeps negative numbers as numbers', async () => {
    expect(await exportRows([{ amount: -5, text: '-1.5' }])).toEqual(['amount;text', '"-5";"-1.5"']);
  });

  it('doubles quotes inside a value so it stays in its own cell', async () => {
    expect(await exportRows([{ description: 'x";"=1+1', other: 'y' }])).toEqual([
      'description;other',
      '"x"";""=1+1";"y"',
    ]);
  });
});
