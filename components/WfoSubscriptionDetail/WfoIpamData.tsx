import React, { FC } from 'react';

import {
    FieldValue,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useGetIpamDetailQuery } from '@/rtk/endpoints/ipamDetail';

export type WfoIpamDataProps = {
    data: FieldValue;
};

export const WfoIpamData: FC<WfoIpamDataProps> = ({ data }) => {
    // Todo: use the lazy query here
    const { data: ipamData } = useGetIpamDetailQuery(data.value);

    // Todo: finish implementation
    return (
        <>
            <WfoJsonCodeBlock data={ipamData} />
        </>
    );
};
