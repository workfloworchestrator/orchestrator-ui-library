import { useGetNmsServiceProductBlocksQuery } from '@/rtk/endpoints/nmsServiceProductBlocks';

import { mapFlatProductBlocksToNestedProductBlock } from './mapFlatProductBlocksToNestedProductBlock';
import { mapNestedProductBlockToNestedComponent } from './mapNestedProductBlockToNestedComponent';
import type { NmsNestedPortComponent } from './types';

export const useNmsNestedPortComponents = (
    subscriptionId: string,
): {
    isLoading: boolean;
    nmsNestedPortComponent?: NmsNestedPortComponent;
} => {
    const { data: flatNmsProductBlocks, isLoading } =
        useGetNmsServiceProductBlocksQuery({
            subscriptionId,
        });

    const nmsNestedProductBlock = flatNmsProductBlocks
        ? mapFlatProductBlocksToNestedProductBlock(
              flatNmsProductBlocks.productBlocks.data,
          )
        : undefined;
    const nmsNestedPortComponent = mapNestedProductBlockToNestedComponent(
        nmsNestedProductBlock,
    );

    return {
        isLoading,
        nmsNestedPortComponent,
    };
};
