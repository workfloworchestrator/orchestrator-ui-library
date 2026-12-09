import { initiateCsvFileDownload } from './csvDownload';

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

  it('writes a date as an ISO string in UTC, whatever the timezone', async () => {
    expect(await exportRows([{ startDate: new Date('2026-01-01T00:00:00.000Z') }])).toEqual([
      'startDate',
      '"2026-01-01T00:00:00.000Z"',
    ]);
  });

  it('leaves the cell empty for an invalid date', async () => {
    expect(await exportRows([{ startDate: new Date('not a date'), name: 'node-1' }])).toEqual([
      'startDate;name',
      ';"node-1"',
    ]);
  });
});
