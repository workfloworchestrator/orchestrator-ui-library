import { FC } from 'react';

import { useLazyGetImsInternalPortByImsPortQuery } from '@/rtk';

import { ImsDataWrapperProps } from './SurfImsData';

export const ImsInternalPortDetail: FC<ImsDataWrapperProps> = ({
    children,
}) => {
    const [getImsInternalPortDetail, { data }] =
        useLazyGetImsInternalPortByImsPortQuery();

    return children(data, getImsInternalPortDetail);
};
