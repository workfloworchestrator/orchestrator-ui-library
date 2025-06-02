import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPortSubscriptions } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscriptions';
import {
    NestedStructure,
    mapFlatStructureToNestedStructure,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import { getSurfNmsServicesPortStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/styles';
import {
    LrssProductBlock,
    NmsProductBlock,
    ProductBlockType,
    SapProductBlock,
    SubscriptionProductBlock,
    VcProductBlock,
    useGetPortsForServiceNewQuery,
} from '@/rtk/endpoints/portsForService';

// Todo: define a type alias to prevent complex types below
type NestedNmsProductBlock<T extends object> = NestedStructure<
    T,
    NmsProductBlock
>;

// Todo UTIL:
const getSapsFromSubscription = (
    sub: NestedStructure<
        SubscriptionProductBlock | LrssProductBlock,
        NmsProductBlock
    >,
): NestedNmsProductBlock<SapProductBlock>[] => {
    const vc = sub.children.filter(
        (d): d is NestedNmsProductBlock<VcProductBlock> =>
            d.type === ProductBlockType.VC,
    );

    const saps = vc.flatMap((v) =>
        v.children.filter(
            (d): d is NestedNmsProductBlock<SapProductBlock> =>
                d.type === ProductBlockType.SAP,
        ),
    );

    return saps;
};

export type SurfNmsChassisDetailPortsNewProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPortsNew: FC<
    SurfNmsChassisDetailPortsNewProps
> = ({ subscriptionId }) => {
    const { portGroupStyle } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );

    const { data, isLoading } = useGetPortsForServiceNewQuery({
        subscriptionId,
    });

    if (!data) {
        return <div>No data</div>;
    }

    const nestedData = mapFlatStructureToNestedStructure<
        NmsProductBlock & {
            tags: string[];
        }
    >(data);

    // return <WfoJsonCodeBlock data={nestedData} />;

    // By convention nestedData[0] is the root of the tree and there is only ONE
    // const isRectangle = (shape: Shape): shape is Rectangle => shape.type === "RECTANGLE";
    const subScr = nestedData.filter(
        (d): d is NestedNmsProductBlock<SubscriptionProductBlock> =>
            d.type === ProductBlockType.SUBSCRIPTION,
    );
    // Check size, else log error
    if (subScr.length === 0 || subScr.length > 1) {
        console.error(
            `Unexpected data returned from backend. Expected 1 result, but received ${subScr.length} results.`,
        );
    }

    // Todo: the children are either SubscriptionProductBlock or LrssProductBlock
    // Therefore the name of this const is not correct
    const lrss = subScr[0].children.filter(
        (d): d is NestedNmsProductBlock<LrssProductBlock> =>
            d.type === ProductBlockType.LRSS,
    );

    const saps =
        lrss.length > 0
            ? getSapsFromSubscription(lrss[0])
            : getSapsFromSubscription(subScr[0]);

    return (
        <>
            {isLoading && <WfoLoading />}
            {!isLoading && data && (
                <>
                    {/*<WfoJsonCodeBlock data={saps} />*/}
                    <EuiSpacer size="xl" />
                    <div css={portGroupStyle}>
                        <SurfNmsPortSubscriptions nestedStructureData={saps} />
                    </div>
                </>
            )}
        </>
    );
};
