import React, { FC, ReactNode, useState } from 'react';

import { EuiBadge } from '@elastic/eui';
import {
    FieldValue,
    ValueOverrideFunction,
    WfoErrorWithMessage,
    WfoExpandableField,
    WfoLoading,
    mapRtkErrorToWfoError,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useLazyGetRipeDataForRangeQuery } from '@/rtk/endpoints/ripeData';

import { SurfRipeKeyValueTable } from './SurfRipeKeyValueTable';

export type SurfRipeDataProps = {
    value: ReactNode;
    prefixId: number;
};

export const SurfRipeData: FC<SurfRipeDataProps> = ({ value, prefixId }) => {
    const [isExpanded, setIsExpanded] = useState<boolean>(false);
    const [getRipeDataForRange, { data, error, isLoading }] =
        useLazyGetRipeDataForRangeQuery();

    if (typeof value !== 'boolean') {
        return <>{value}</>;
    }

    const handleExpandChange = (isExpanded: boolean) => {
        setIsExpanded(isExpanded);
        getRipeDataForRange(prefixId.toString());
    };

    return (
        <WfoExpandableField
            isExpanded={isExpanded}
            title={<EuiBadge>{value.toString()}</EuiBadge>}
            onExpandedChange={handleExpandChange}
        >
            {isLoading && <WfoLoading />}
            {error && (
                <WfoErrorWithMessage error={mapRtkErrorToWfoError(error)} />
            )}
            {data && <SurfRipeKeyValueTable ripeData={data} />}
        </WfoExpandableField>
    );
};

export const ripeDataRenderFunction: ValueOverrideFunction = (
    fieldValue,
    allFieldValues,
) => {
    if (fieldValue.value === null || fieldValue.value === undefined) {
        return null;
    }

    const ipamPrefixIdFieldValue = allFieldValues.find(
        (fieldValue) =>
            fieldValue.field === 'ipamPrefixId' &&
            typeof fieldValue.value === 'number',
    ) as FieldValue | undefined;

    const prefixId =
        typeof ipamPrefixIdFieldValue?.value === 'number'
            ? ipamPrefixIdFieldValue.value
            : undefined;

    return prefixId ? (
        <SurfRipeData value={fieldValue.value} prefixId={prefixId} />
    ) : (
        <EuiBadge>{fieldValue.value.toString()}</EuiBadge>
    );
};
