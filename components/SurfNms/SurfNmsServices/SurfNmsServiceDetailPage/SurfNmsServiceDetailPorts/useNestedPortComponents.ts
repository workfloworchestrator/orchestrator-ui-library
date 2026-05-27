import { useGetNmsServiceProductBlocksQuery } from '@/rtk/endpoints/nmsServiceProductBlocks';

import { mapFlatProductBlocksToNestedProductBlock } from './mapFlatProductBlocksToNestedProductBlock';
import { mapNestedProductBlockToNestedComponent } from './mapNestedProductBlockToNestedComponent';
import type { NmsNestedPortComponent, NmsNestedProductBlock } from './types';

export const useNmsNestedProductBlock = (
    subscriptionId: string,
    skip = false,
): {
    isLoading: boolean;
    nmsNestedProductBlock?: NmsNestedProductBlock;
} => {
    const { data: flatNmsProductBlocks, isLoading } =
        useGetNmsServiceProductBlocksQuery({ subscriptionId }, { skip });

    const nmsNestedProductBlock = flatNmsProductBlocks
        ? mapFlatProductBlocksToNestedProductBlock(
              flatNmsProductBlocks.productBlocks.data,
          )
        : undefined;

    return {
        isLoading,
        nmsNestedProductBlock,
    };
};

export const useNmsNestedPortComponentFromProductBlock = (
    nmsNestedProductBlock?: NmsNestedProductBlock,
): {
    nmsNestedPortComponent?: NmsNestedPortComponent;
} => {
    const nmsNestedPortComponent = nmsNestedProductBlock
        ? mapNestedProductBlockToNestedComponent(nmsNestedProductBlock)
        : undefined;

    return {
        nmsNestedPortComponent,
    };
};
