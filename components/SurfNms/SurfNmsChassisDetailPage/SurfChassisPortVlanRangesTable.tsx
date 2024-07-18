import React from 'react';

import { EuiFlexGroup, EuiText } from '@elastic/eui';
import { SerializedStyles } from '@emotion/react/dist/emotion-react.cjs';
import {
    WfoBasicTable,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsPortTableColumns } from '@/types';

export type NmsPortTableExpandedRowColumns = Pick<
    NmsPortTableColumns,
    'description' | 'status'
> & {
    vlanRange: string;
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
    return (
        <EuiFlexGroup direction="column">
            <EuiText>
                This id will be used to fetch more info:{' '}
                <b>{extraData?.subscriptionId}</b>
            </EuiText>
            <WfoBasicTable
                data={[]}
                columns={columns}
                customTableStyle={customTableStyle}
            />
        </EuiFlexGroup>
    );
};
