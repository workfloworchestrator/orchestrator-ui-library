import React, { FC } from 'react';

import {
    WfoKeyValueTable,
    WfoKeyValueTableDataType,
} from '@orchestrator-ui/orchestrator-ui-components';

import { RipeData } from '@/types';

export type SurfRipeKeyValueTableProps = {
    ripeData: RipeData;
};

export const SurfRipeKeyValueTable: FC<SurfRipeKeyValueTableProps> = ({
    ripeData,
}) => {
    const keyValues: WfoKeyValueTableDataType[] = Object.entries(ripeData).map(
        (ripeData) => {
            const key = ripeData[0];
            const value = ripeData[1];

            if (Array.isArray(value)) {
                return {
                    key: key,
                    value: value.join(', '),
                };
            }

            return {
                key,
                value,
            };
        },
    );

    return (
        <>
            <WfoKeyValueTable keyValues={keyValues} />
        </>
    );
};
