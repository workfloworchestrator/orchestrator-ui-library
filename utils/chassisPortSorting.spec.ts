import { SortOrder } from '@orchestrator-ui/orchestrator-ui-components';

import { NmsPortTableColumns } from '@/types';

import { sortPortListItems } from './listPageUtils';

describe('chassis subscription sorting', () => {
    const rows = [
        { subscriptionId: 'bbbb-1', port: '0/1/2' },
        { subscriptionId: 'aaaa-2', port: '0/1/10' },
        { subscriptionId: 'aaaa-2', port: '0/1/2' },
        { subscriptionId: 'aaaa-1', port: 'AE20' },
    ] as NmsPortTableColumns[];

    it('sorts the full subscription id with a numeric port tie-breaker', () => {
        const result = sortPortListItems(rows, {
            field: 'subscriptionId',
            sortOrder: SortOrder.ASC,
        });

        expect(result.map((row) => row.port)).toEqual([
            'AE20',
            '0/1/2',
            '0/1/10',
            '0/1/2',
        ]);
    });

    it('reverses subscription order while keeping tied ports in numeric order', () => {
        const result = sortPortListItems(rows, {
            field: 'subscriptionId',
            sortOrder: SortOrder.DESC,
        });

        expect(result.map((row) => row.port)).toEqual([
            '0/1/2',
            '0/1/2',
            '0/1/10',
            'AE20',
        ]);
    });
});
