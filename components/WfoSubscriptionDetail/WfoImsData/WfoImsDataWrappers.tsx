import React, { FC } from 'react';

import {
    useLazyGetImsNodeByIdQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
} from '@/rtk';

export type WfoImsDataWrapperProps = {
    children: (
        imsData: object | undefined,
        dataFetchTrigger: (imsId: string) => void,
    ) => React.ReactNode;
};

export const WfoImsNodeDetail: FC<WfoImsDataWrapperProps> = ({ children }) => {
    const [getImsNodeDetail, { data }] = useLazyGetImsNodeByIdQuery();

    return children(data, getImsNodeDetail);
};

export const WfoImsCircuitDetail: FC<WfoImsDataWrapperProps> = ({
    children,
}) => {
    const [getImsCircuitDetail, { data }] =
        useLazyGetImsServiceByImsServiceIdQuery();

    return children(data, getImsCircuitDetail);
};
