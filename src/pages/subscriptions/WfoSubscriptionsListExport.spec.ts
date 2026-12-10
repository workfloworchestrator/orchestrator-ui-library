import { act, renderHook } from '@testing-library/react';

import type { SubscriptionSearchListItem } from '@/components/WfoSubscriptionsList/subscriptionListItem';
import { useTableCsvExport } from '@/components/WfoTable/WfoStructuredSearchTable/useGraphqlSearchExport';
import type {
  SubscriptionListSearchPayload,
  SubscriptionListSearchResponse,
  SubscriptionSearchNode,
} from '@/rtk/endpoints/subscriptionList';

// The table export, rendered all the way to the csv. The generic hook and the csv writer are the real ones, so a
// test sees exactly the rows and headers that reach the csv library. Only the network and the browser are replaced.
const mockSubscriptionSearchTrigger = jest.fn();
const mockShowToastMessage = jest.fn();

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/hooks', () => ({ useShowToastMessage: () => ({ showToastMessage: mockShowToastMessage }) }));
jest.mock('@/rtk', () => ({
  orchestratorApi: { injectEndpoints: () => ({}) },
  getErrorDetail: () => undefined,
  useLazyGetSubscriptionListSearchQuery: () => [mockSubscriptionSearchTrigger],
}));

// The row mapper of the page is private, so the test maps a hit the same way: flattened product and customer keys and
// parsed dates
const mapResponse = (response: SubscriptionListSearchResponse) =>
  response.searchEdges.map(
    ({ score, matchingFields, node }) =>
      ({
        ...node,
        'product.name': node.product?.name,
        'product.tag': node.product?.tag,
        'customer.fullname': node.customer?.fullname,
        'customer.shortcode': node.customer?.shortcode,
        startDate: node.startDate ? new Date(node.startDate) : null,
        endDate: node.endDate ? new Date(node.endDate) : null,
        score: { score, matchingFields },
      }) as unknown as SubscriptionSearchListItem,
  );

const mockExportResponse: SubscriptionListSearchResponse = {
  searchEdges: [
    {
      score: 1,
      matchingFields: [],
      node: {
        subscriptionId: 'subscription-id',
        description: 'A subscription',
        status: 'ACTIVE' as never,
        insync: true,
        product: { name: 'product', tag: 'PRODUCT' },
        customer: { fullname: 'Customer', shortcode: 'CUST' },
        startDate: '2026-01-01T00:00:00.000Z',
        endDate: '2026-12-31T00:00:00.000Z',
        note: 'a note',
        metadata: { key: 'value' },
      },
    },
  ],
  pageInfo: { hasNextPage: false, totalItems: 1 },
  nextPageCursor: null,
};

const EXPORT_TEST_TABLE_COLUMNS = Object.fromEntries(
  [
    ['subscriptionId', 'subscription.subscription_id', 'id'],
    ['description', 'subscription.description', 'description'],
    ['status', 'subscription.status', 'status'],
    ['insync', 'subscription.insync', 'insync'],
    ['product.name', 'subscription.product.name', 'product'],
    ['product.tag', 'subscription.product.tag', 'tag'],
    ['customer.fullname', undefined, 'customerFullname'],
    ['customer.shortcode', undefined, 'customerShortcode'],
    ['startDate', 'subscription.start_date', 'startDate'],
    ['endDate', 'subscription.end_date', 'endDate'],
    ['note', 'subscription.note', 'note'],
    ['metadata', 'subscription.metadata', 'metadata'],
  ].map(([column, searchPath, label]) => [column, { label, ...(searchPath ? { searchPath } : {}) }]),
) as Partial<Record<keyof SubscriptionSearchListItem, { label?: string; searchPath?: string }>>;

const getExportPayload = (columns: string[]): SubscriptionListSearchPayload => ({
  query: '',
  limit: 10,
  offset: 0,
  columns,
  order_by: { element: 'subscription.start_date', direction: 'desc' },
});

const runExportToCsv = async (
  payload: SubscriptionListSearchPayload,
  hiddenColumns: readonly (keyof SubscriptionSearchListItem)[] = [],
) => {
  const { result } = renderHook(() =>
    useTableCsvExport<SubscriptionSearchListItem, SubscriptionListSearchPayload, SubscriptionSearchNode>({
      searchPayload: payload,
      fetchPage: (pagePayload) => mockSubscriptionSearchTrigger(pagePayload).unwrap(),
      mapResponse,
      tableColumns: EXPORT_TEST_TABLE_COLUMNS,
      hiddenColumns,
      fileName: 'Subscriptions',
    }),
  );

  await act(async () => {
    await result.current.exportData();
  });

  return getDownloadedCsv();
};

let downloadedCsv: Promise<string> = Promise.resolve('');

// jsdom has no Blob.text(), so its FileReader reads what the real writer handed over
const readBlobText = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(blob);
  });

// The writer quotes every cell and doubles the quotes inside it. An unquoted empty cell is the writer's empty value.
const unquoteCsvCell = (cell: string) => {
  if (cell === '""') return '';
  if (cell.startsWith('"') && cell.endsWith('"')) return cell.slice(1, -1).replace(/""/g, '"');
  return cell;
};

const getDownloadedCsv = async () => {
  const fileContent = await downloadedCsv;
  const [headerLine, ...rowLines] = fileContent.split('\n');
  const headers = headerLine ? headerLine.split(';') : [];

  return {
    headers,
    rows: rowLines.map((rowLine) =>
      Object.fromEntries(rowLine.split(';').map((cell, index) => [headers[index], unquoteCsvCell(cell)])),
    ),
  };
};

describe('the subscriptions table export', () => {
  beforeEach(() => {
    mockSubscriptionSearchTrigger.mockReturnValue({ unwrap: () => Promise.resolve(mockExportResponse) });
    // jsdom has no object URLs, so they are assigned here and removed by the afterEach below
    URL.createObjectURL = (blob) => {
      downloadedCsv = readBlobText(blob as Blob);
      return 'blob:csv';
    };
    URL.revokeObjectURL = () => undefined;
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });

  afterEach(() => {
    delete (URL as { createObjectURL?: unknown }).createObjectURL;
    delete (URL as { revokeObjectURL?: unknown }).revokeObjectURL;
  });

  it('writes only the selected and visible columns, in their table order', async () => {
    const { headers, rows } = await runExportToCsv(getExportPayload(['subscriptionId', 'description', 'startDate']));

    expect(headers).toEqual(['id', 'description', 'customerFullname', 'customerShortcode', 'startDate']);
    expect(Object.keys(rows[0])).toEqual(['id', 'description', 'customerFullname', 'customerShortcode', 'startDate']);
  });

  it('leaves the always-requested id out of the csv when the user hid it', async () => {
    const payload = getExportPayload(['subscriptionId', 'description']);

    const { headers, rows } = await runExportToCsv(payload, ['subscriptionId']);

    expect(headers).toEqual(['description', 'customerFullname', 'customerShortcode']);
    expect(rows[0]).toEqual({
      description: 'A subscription',
      customerFullname: 'Customer',
      customerShortcode: 'CUST',
    });
    expect(payload.columns).toEqual(['subscriptionId', 'description']);
  });

  it('leaves a derived nested column out of the csv when the table did not select it', async () => {
    const { headers, rows } = await runExportToCsv(getExportPayload(['subscriptionId', 'product.tag']));

    expect(headers).toEqual(['id', 'tag', 'customerFullname', 'customerShortcode']);
    expect(rows[0]).toEqual({
      id: 'subscription-id',
      tag: 'PRODUCT',
      customerFullname: 'Customer',
      customerShortcode: 'CUST',
    });
  });

  it('serializes a selected metadata object and writes a date as an ISO string', async () => {
    const { rows } = await runExportToCsv(getExportPayload(['subscriptionId', 'metadata', 'startDate']));

    expect(rows[0].metadata).toBe('{"key":"value"}');
    expect(rows[0].startDate).toBe('2026-01-01T00:00:00.000Z');
  });
});
