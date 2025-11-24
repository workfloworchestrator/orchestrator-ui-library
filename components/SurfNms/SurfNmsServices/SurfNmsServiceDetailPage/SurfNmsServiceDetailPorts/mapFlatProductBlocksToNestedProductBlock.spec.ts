import { FlatProductBlock } from '@/rtk/endpoints/nmsServiceProductBlocks';

import { mapFlatProductBlocksToNestedProductBlock } from './mapFlatProductBlocksToNestedProductBlock';

describe('mapFlatStructureToNestedStructure', () => {
    it('returns a nested structure', () => {
        // Given
        // Test data represents this structure:
        // - item-0
        //   - item-1
        //     - item-2
        //     - item-3
        const flatProductBlocks: FlatProductBlock[] = [
            {
                id: 'id1',
                parent: null,
                tags: [],
                kv: [],
            },
            {
                id: 'id2',
                parent: 'id1',
                tags: [],
                kv: [],
            },
            {
                id: 'id3',
                parent: 'id2',
                tags: [],
                kv: [],
            },
            {
                id: 'id4',
                parent: 'id2',
                tags: [],
                kv: [],
            },
        ];

        // When
        const result =
            mapFlatProductBlocksToNestedProductBlock(flatProductBlocks);

        // Then
        expect(result.id).toBe('id1');

        expect(result.productBlocks.length).toBe(1);
        expect(result.productBlocks[0].id).toBe('id2');

        const subSubProductBlocks = result.productBlocks[0].productBlocks;
        expect(subSubProductBlocks[0].id).toBe('id3');
        expect(subSubProductBlocks[1].id).toBe('id4');
    });
});
