import {
    mergeGnmiDataIntoItem,
    portComparator,
} from '@/components/SurfNms/utils';

describe('utils()', () => {
    describe('portComparator()', () => {
        it('compares ports as tuples when both are port tuples', () => {
            const leftPort = '0/15/1';
            const rightPort = '0/2/10';

            const result = portComparator(leftPort, rightPort);

            expect(result).toBeGreaterThan(0);
        });
        it('compares ports as strings when both are not port tuples', () => {
            const leftPort = 'zzz';
            const rightPort = 'aaa';

            const result = portComparator(leftPort, rightPort);

            expect(result).toBeGreaterThan(0);
        });
        it('returns a value less then 0 when the left port is a port tuple and the right port is a string', () => {
            const leftPort = '0/1/6';
            const rightPort = 'aaa';

            const result = portComparator(leftPort, rightPort);

            expect(result).toBeLessThan(0);
        });
        it('returns a positive value when the left port is a string and the right port is a port tuple', () => {
            const leftPort = 'aaa';
            const rightPort = '0/1/6';

            const result = portComparator(leftPort, rightPort);

            expect(result).toBeGreaterThan(0);
        });
        it('sorts by port tuple and then by string', () => {
            const ports = [
                '0/0/10',
                '0/0/0',
                'A-Port',
                'a-Port',
                'z-Port',
                'Z-Port',
                '1/0/10',
                '0/0/1',
                '0/0/9',
                '0/0/2',
                '0/1/8',
            ];

            const result = [...ports].sort(portComparator);

            const expected = [
                '0/0/0',
                '0/0/1',
                '0/0/2',
                '0/0/9',
                '0/0/10',
                '0/1/8',
                '1/0/10',
                'A-Port',
                'a-Port',
                'z-Port',
                'Z-Port',
            ];
            expect(result).toEqual(expected);
        });
    });

    describe('mergeGnmiDataIntoItem()', () => {
        it('merges gnmi data into an item', () => {
            type ItemType = {
                key1: string;
                key2: string;
                key3: string;
            };

            const item: ItemType = {
                key1: 'value1',
                key2: 'value2',
                key3: 'value3',
            };

            const data: Partial<ItemType> = {
                key1: 'new value1',
                key2: 'new value2',
            };

            const expectedData: ItemType = {
                key1: 'new value1',
                key2: 'new value2',
                key3: 'value3',
            };

            const result = mergeGnmiDataIntoItem<ItemType>(item, data);

            expect(result).toEqual(expectedData);
        });
    });
});
