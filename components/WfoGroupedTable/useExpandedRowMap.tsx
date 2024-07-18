import React, { ReactNode, useState } from 'react';

import { SerializedStyles } from '@emotion/react/dist/emotion-react.cjs';
import { WfoBasicTableColumns } from '@orchestrator-ui/orchestrator-ui-components';

import { ExpandedRowParams } from '@/types';

type ExpandedRowMap = Record<string, ReactNode>;

type UseExpandedRowMapProps<T extends object, V extends object> = {
    data?: Record<string, T[]>;
    columns: WfoBasicTableColumns<T>;
    customTableStyle: SerializedStyles;
    renderExpandedRow: (params: ExpandedRowParams<T, V>) => React.ReactNode;
};

export const useExpandedRowMap = <T extends object, V extends object>({
    data,
    columns,
    customTableStyle,
    renderExpandedRow,
}: UseExpandedRowMapProps<T, V>) => {
    const [itemIdToExpandedRowMap, setItemIdToExpandedRowMap] =
        useState<ExpandedRowMap>({});

    const updateExpandedRowMap = (key: string, extraData?: V) => {
        if (itemIdToExpandedRowMap[key]) {
            const updatedItemIdToExpandedRowMap = { ...itemIdToExpandedRowMap };
            delete updatedItemIdToExpandedRowMap[key];
            setItemIdToExpandedRowMap(updatedItemIdToExpandedRowMap);
        } else {
            setItemIdToExpandedRowMap({
                ...itemIdToExpandedRowMap,
                [key]: renderExpandedRow({
                    key,
                    data: data ? data[key] : [],
                    columns,
                    customTableStyle,
                    extraData,
                }),
            });
        }
    };

    return { itemIdToExpandedRowMap, updateExpandedRowMap };
};
