import React, { FC } from 'react';

import { FieldValue } from '@orchestrator-ui/orchestrator-ui-components';

export type WfoImsDataProps = {
    data: FieldValue;
};

export const WfoImsData: FC<WfoImsDataProps> = ({ data }) => {
    return <div>{data.value}</div>;
};
