import React, { FC } from 'react';

import {
    useLazyGetIpamAddressByIdQuery,
    useLazyGetIpamPrefixByIdQuery,
} from '@/rtk';

export type WfoIpamDataWrapperProps = {
    children: (
        imsData: object | undefined,
        dataFetchTrigger: (imsId: string) => void,
    ) => React.ReactNode;
};

export const WfoIpamPrefix: FC<WfoIpamDataWrapperProps> = ({ children }) => {
    const [getIpamPrefixById, { data }] = useLazyGetIpamPrefixByIdQuery();

    return children(data, getIpamPrefixById);
};

export const WfoIpamAddress: FC<WfoIpamDataWrapperProps> = ({ children }) => {
    const [getIpamAddressById, { data }] = useLazyGetIpamAddressByIdQuery();

    return children(data, getIpamAddressById);
};
