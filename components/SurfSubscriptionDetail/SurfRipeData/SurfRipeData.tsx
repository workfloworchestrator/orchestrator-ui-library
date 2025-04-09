import React, { FC, ReactNode, useState } from 'react';

import { EuiBadge } from '@elastic/eui';
import {
    FieldValue,
    ValueOverrideFunction,
    WfoErrorWithMessage,
    WfoExpandableField,
    mapRtkErrorToWfoError,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useLazyGetRipeDataForRangeQuery } from '@/rtk/endpoints/ripeData';
import { getFirstIpWithPrefixFromString } from '@/utils';

import { SurfRipeKeyValueTable } from './SurfRipeKeyValueTable';

export type SurfRipeDataProps = {
    value: ReactNode;
    range: string;
};

export const SurfRipeData: FC<SurfRipeDataProps> = ({ value, range }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [getRipeDataForRange, { data, error }] =
        useLazyGetRipeDataForRangeQuery();

    if (typeof value !== 'boolean') {
        return <>{value}</>;
    }

    const handleExpandChange = (isExpanded: boolean) => {
        setIsExpanded(isExpanded);
        getRipeDataForRange(range);
    };

    return (
        <WfoExpandableField
            isExpanded={isExpanded}
            title={<EuiBadge>{value.toString()}</EuiBadge>}
            onExpandedChange={handleExpandChange}
        >
            {error && (
                <WfoErrorWithMessage error={mapRtkErrorToWfoError(error)} />
            )}
            {data && <SurfRipeKeyValueTable data={data.attributes.attribute} />}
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

    const titleValue = allFieldValues.find(
        (fieldValue) =>
            fieldValue.field === 'title' &&
            typeof fieldValue.value === 'string',
    ) as FieldValue | undefined;

    const title =
        typeof titleValue?.value === 'string' ? titleValue.value : undefined;

    // Todo: temporary parsing title string to get ip range. Waiting for backend ticket:
    // https://git.ia.surfsara.nl/netdev/automation/projects/orchestrator/-/issues/2303
    const parsedIpWithPrefix = title && getFirstIpWithPrefixFromString(title);

    return parsedIpWithPrefix ? (
        <SurfRipeData value={fieldValue.value} range={parsedIpWithPrefix} />
    ) : (
        <EuiBadge>{fieldValue.value.toString()}</EuiBadge>
    );
};
