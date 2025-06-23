import { NestedNmsProductBlock } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/getSapsFromSubscription';
import {
    NmsProductBlock,
    ProductBlockType,
    ProductProductBlock,
    SubscriptionProductBlock,
} from '@/types';

import { NestedStructure } from './mapFlatStructureToNestedStructure';

// Todo: combine multiple functions in this folder in 1 file as "nestedNmsProductBlockUtils"
export const getProductFromSubscription = (
    productBlock: NestedStructure<SubscriptionProductBlock, NmsProductBlock>,
): ProductProductBlock | null =>
    productBlock.children.find(
        (d): d is NestedNmsProductBlock<ProductProductBlock> =>
            d.type === ProductBlockType.PRODUCT,
    ) || null;
