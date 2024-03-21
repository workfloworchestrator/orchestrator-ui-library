import React, { FC } from 'react';

import { FieldValue } from '@orchestrator-ui/orchestrator-ui-components';

export type WfoIpamDataProps = {
    key: string;
    value: FieldValue['value'];
};

export const WfoIpamData: FC<WfoIpamDataProps> = ({ key, value }) => {
    return (
        <>
            <div>{key}</div>
            <div css={{ color: 'hotpink' }}>{value}</div>
        </>
    );
};
