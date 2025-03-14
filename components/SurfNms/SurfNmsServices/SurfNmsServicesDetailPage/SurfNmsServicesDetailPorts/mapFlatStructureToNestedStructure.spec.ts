import {
    FlatStructure,
    mapFlatStructureToNestedStructure,
} from './mapFlatStructureToNestedStructure';

type TestObject = {
    name: string;
};

describe('mapFlatStructureToNestedStructure', () => {
    it('returns a nested structure', () => {
        // Given

        // Test data represents this structure:
        // - item-0
        //   - item-1
        //     - item-2
        //     - item-3
        const flatStructure: FlatStructure<TestObject>[] = [
            {
                id: 0,
                parentId: null,
                name: 'item-0',
            },
            {
                id: 1,
                parentId: 0,
                name: 'item-1',
            },
            {
                id: 2,
                parentId: 1,
                name: 'item-2',
            },
            {
                id: 3,
                parentId: 1,
                name: 'item-3',
            },
        ];

        // When
        const result = mapFlatStructureToNestedStructure(flatStructure);

        // Then
        expect(result.length).toBe(1);

        const item0 = result[0];
        expect(item0.name).toBe('item-0');
        expect(item0.children.length).toBe(1);

        const item1 = item0.children[0];
        expect(item1.name).toBe('item-1');
        expect(item1.children.length).toBe(2);

        const [item2, item3] = item1.children;
        expect(item2.name).toBe('item-2');
        expect(item2.children.length).toBe(0);
        expect(item3.name).toBe('item-3');
        expect(item3.children.length).toBe(0);
    });
    it('returns a nested structure with 2 parents', () => {
        // Test data represents this structure:
        // - item-0
        //   - item-1
        // - item-2
        //   - item-3
        const flatStructure: FlatStructure<TestObject>[] = [
            {
                id: 0,
                parentId: null,
                name: 'item-0',
            },
            {
                id: 1,
                parentId: 0,
                name: 'item-1',
            },
            {
                id: 2,
                parentId: null,
                name: 'item-2',
            },
            {
                id: 3,
                parentId: 2,
                name: 'item-3',
            },
        ];

        // When
        const result = mapFlatStructureToNestedStructure(flatStructure);

        // Then
        expect(result.length).toBe(2);
        const [item0, item2] = result;

        expect(item0.name).toBe('item-0');
        expect(item0.children.length).toBe(1);
        const item1 = item0.children[0];
        expect(item1.name).toBe('item-1');
        expect(item1.children.length).toBe(0);

        expect(item2.name).toBe('item-2');
        expect(item2.children.length).toBe(1);
        const item3 = item2.children[0];
        expect(item3.name).toBe('item-3');
        expect(item3.children.length).toBe(0);
    });

    it('leaves out the items without parent', () => {
        // Given

        // Test data represents this structure:
        // - item-0
        //   - item-1
        //
        // Items without parent, not included in response: item-2
        const flatStructure: FlatStructure<TestObject>[] = [
            {
                id: 0,
                parentId: null,
                name: 'item-0',
            },
            {
                id: 1,
                parentId: 0,
                name: 'item-1',
            },
            {
                id: 2,
                parentId: 999,
                name: 'item-2',
            },
        ];

        // When
        const result = mapFlatStructureToNestedStructure(flatStructure);

        // Then
        expect(result.length).toBe(1);
        const item0 = result[0];

        expect(item0.name).toBe('item-0');
        expect(item0.children.length).toBe(1);

        const item1 = item0.children[0];
        expect(item1.name).toBe('item-1');
        expect(item1.children.length).toBe(0);
    });
});
