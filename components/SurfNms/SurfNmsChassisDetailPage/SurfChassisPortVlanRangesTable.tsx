import React from 'react';

import { EuiFlexGroup } from '@elastic/eui';
import { SerializedStyles } from '@emotion/react/dist/emotion-react.cjs';
import {
    WfoBasicTable,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import { mapNmsSubscriptionToNmsVlanListItems } from '@/components';
import {
    VlansForPortSubscriptionQueryVariables,
    useGetVlansForPortSubscriptionQuery,
} from '@/rtk/endpoints/vlanRangesForPort';
import { NmsPortTableColumns } from '@/types';

export type NmsPortTableExpandedRowColumns = Pick<
    NmsPortTableColumns,
    'description' | 'status'
> & {
    vlanRange: string;
    subscriptionId?: string;
};

export const SurfChassisPortVlanRangesTable = ({
    columns,
    customTableStyle,
    extraData,
}: {
    columns: WfoTableColumns<NmsPortTableExpandedRowColumns>;
    customTableStyle: SerializedStyles;
    extraData?: NmsPortTableColumns;
}) => {
    const graphqlQueryVariables: VlansForPortSubscriptionQueryVariables = {
        id: extraData?.subscriptionId ?? '',
    };

    const { data, isLoading } = useGetVlansForPortSubscriptionQuery(
        graphqlQueryVariables,
    );
    const mappedData = mapNmsSubscriptionToNmsVlanListItems(data);

    return (
        <EuiFlexGroup direction="column">
            <WfoBasicTable
                isLoading={isLoading}
                data={mappedData}
                columns={columns}
                customTableStyle={customTableStyle}
            />
        </EuiFlexGroup>
    );
};
