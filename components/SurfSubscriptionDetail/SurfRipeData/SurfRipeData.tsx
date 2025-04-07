import React, { FC, ReactNode, useState } from 'react';

import { EuiBadge } from '@elastic/eui';
import {
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useLazyGetRipeDataForRangeQuery } from '@/rtk/endpoints/ripeData';

export type SurfRipeDataProps = {
    dummy: ReactNode;
    range: string;
};

export const SurfRipeData: FC<SurfRipeDataProps> = ({ dummy }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [getRipeDataForRange, { data, error }] =
        useLazyGetRipeDataForRangeQuery();

    if (typeof dummy !== 'boolean') {
        return <>{dummy}</>;
    }

    const handleExpandChange = (isExpanded: boolean) => {
        setIsExpanded(isExpanded);
        // getRipeDataForRange('0.0.0.0%2F0'); // Data
        getRipeDataForRange('99.0.0.0%2F16'); // No Data with errormessage
    };

    console.log('Rendering SurfRipeData', { data });

    return (
        <WfoExpandableField
            isExpanded={isExpanded}
            title={<EuiBadge>{dummy.toString()}</EuiBadge>}
            onExpandedChange={handleExpandChange}
        >
            {/* Todo: map to key-values and map these to a KeyValue component */}
            {data && <WfoJsonCodeBlock data={data.attributes.attribute} />}

            {/* Todo: consider type for this and a component to render it */}
            {error && <h1>Error status from server: {error.toString()}</h1>}
        </WfoExpandableField>
    );
};
