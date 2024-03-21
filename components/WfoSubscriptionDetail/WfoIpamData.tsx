import React, { FC } from 'react';

import {
    FieldValue,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useGetIpamDetailQuery } from '@/rtk/endpoints/ipamDetail';

export type WfoIpamDataProps = {
    value: FieldValue['value'];
};

export const WfoIpamData: FC<WfoIpamDataProps> = ({ value }) => {
    // Todo: use the lazy query here
    const { data } = useGetIpamDetailQuery(value);

    return (
        <>
            <WfoJsonCodeBlock data={data} />
        </>
    );
};
