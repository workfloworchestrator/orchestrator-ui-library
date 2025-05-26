import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoJsonCodeBlock,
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
    NmsProductBlock,
    ProductBlockType,
    SapProductBlock,
    SubscriptionProductBlock,
    VcProductBlock,
    useGetPortsForServiceNewQuery,
} from '@/rtk/endpoints/portsForService';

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
    // Todo: Mock call -- Remove before PR
    // const data = parsedMockResponse;
    // const isLoading = false;

    if (!data) {
        return <div>No data</div>;
    }

    const nestedData = mapFlatStructureToNestedStructure<
        NmsProductBlock & {
            tags: string[];
        }
    >(data);

    console.log('parent', { data, nestedData });

    // Todo: define a type alias to prevent complex types below
    type TestType<T extends object> = NestedStructure<T, NmsProductBlock>;

    // By convention nestedData[0] is the root of the tree and there is only ONE
    // const isRectangle = (shape: Shape): shape is Rectangle => shape.type === "RECTANGLE";
    const subScr = nestedData.filter(
        (d): d is TestType<SubscriptionProductBlock> =>
            d.type === ProductBlockType.SUBSCRIPTION,
    );
    // Check size, else log error
    if (subScr.length === 0 || subScr.length > 1) {
        console.error(
            `Unexpected data returned from backend. Expected 1 result, but received ${subScr.length} results.`,
        );
    }

    const vc = subScr[0].children.filter(
        (d): d is TestType<VcProductBlock> => d.type === ProductBlockType.VC,
    );

    // The Children are the ones that need to be rendered:
    // [{ SAP }, { SAP }]

    const saps = vc[0].children.filter(
        (d): d is TestType<SapProductBlock> => d.type === ProductBlockType.SAP,
    );

    // Skip the VC and proceed to the SAP

    return (
        <>
            {isLoading && <WfoLoading />}
            {!isLoading && data && (
                <>
                    {/*<WfoJsonCodeBlock data={saps} />*/}
                    <EuiSpacer size="xl" />
                    {/*<div css={portGroupStyle}>*/}
                    <SurfNmsPortSubscriptions nestedStructureData={saps} />
                    {/*</div>*/}
                </>
            )}
        </>
    );

    // return <WfoJsonCodeBlock data={nestedData} />
};
