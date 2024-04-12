import React, { FC } from 'react';

import {
    useLazyGetImsNodeByIdQuery,
    useLazyGetImsPortByImsPortQuery,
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

export const WfoImsPortDetail: FC<WfoImsDataWrapperProps> = ({ children }) => {
    const [getImsPortDetail, { data }] = useLazyGetImsPortByImsPortQuery();

    return children(data, getImsPortDetail);
};

export const WfoImsCircuitDetail: FC<WfoImsDataWrapperProps> = ({
    children,
}) => {
    const [getImsCircuitDetail, { data }] =
        useLazyGetImsServiceByImsServiceIdQuery();

    return children(data, getImsCircuitDetail);
};
