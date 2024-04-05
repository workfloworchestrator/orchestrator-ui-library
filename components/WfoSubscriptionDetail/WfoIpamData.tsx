import React, { FC, useState } from 'react';

import {
    FieldValue,
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useLazyGetIpamDetailQuery } from '@/rtk';

export type WfoIpamDataProps = {
    data: FieldValue;
};

export const WfoIpamData: FC<WfoIpamDataProps> = ({ data }) => {
    const [getIpamDetail, { data: ipamData }] = useLazyGetIpamDetailQuery();
    const [isExpanded, setIsExpanded] = useState(false);

    const handleExpand = (updatedIsExpanded: boolean) => {
        setIsExpanded(updatedIsExpanded);

        if (updatedIsExpanded) {
            getIpamDetail(data.value?.toString() ?? '');
        }
    };

    if (!data.value) {
        return null;
    }

    return (
        <WfoExpandableField
            isExpanded={isExpanded}
            title={data.value}
            onExpandedChange={handleExpand}
        >
            <WfoJsonCodeBlock data={ipamData ?? {}} isBasicStyle />
        </WfoExpandableField>
    );
};
