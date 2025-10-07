import { SortOrder } from '@orchestrator-ui/orchestrator-ui-components';

import { sortData } from '@/utils/listPageUtils';

describe.skip('utils', () => {
    describe('sortData()', () => {
        it('returns the array sorted by name', () => {
            // Given
            type TestType = {
                name: string;
                age: number;
            };
            const data: TestType[] = [
                {
                    name: 'test-b',
                    age: 1,
                },
                {
                    name: 'test-a',
                    age: 2,
                },
            ];

            // When
            const result = sortData(data, {
                field: 'name',
                sortOrder: SortOrder.ASC,
            });

            // Then
            expect(result[0]).toEqual({
                name: 'test-a',
                age: 2,
            });
            expect(result[1]).toEqual({
                name: 'test-b',
                age: 1,
            });
        });
    });
});
