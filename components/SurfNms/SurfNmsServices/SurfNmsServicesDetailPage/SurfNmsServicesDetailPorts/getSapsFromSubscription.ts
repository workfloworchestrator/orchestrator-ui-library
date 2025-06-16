import {
    LrssProductBlock,
    NmsProductBlock,
    ProductBlockType,
    SapProductBlock,
    SubscriptionProductBlock,
    VcProductBlock,
} from '@/rtk/endpoints/portsForService';

import { NestedStructure } from './mapFlatStructureToNestedStructure';

export type NestedNmsProductBlock<T extends object> = NestedStructure<
    T,
    NmsProductBlock
>;

export const getSapsFromSubscription = (
    sub: NestedStructure<
        SubscriptionProductBlock | LrssProductBlock,
        NmsProductBlock
    >,
): NestedNmsProductBlock<SapProductBlock>[] => {
    const vc = sub.children.filter(
        (d): d is NestedNmsProductBlock<VcProductBlock> =>
            d.type === ProductBlockType.VC,
    );

    return vc.flatMap((v) =>
        v.children.filter(
            (d): d is NestedNmsProductBlock<SapProductBlock> =>
                d.type === ProductBlockType.SAP,
        ),
    );
};
