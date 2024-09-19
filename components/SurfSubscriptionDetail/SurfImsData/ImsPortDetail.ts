import { FC } from 'react';

import { useLazyGetImsPortByImsPortQuery } from '@/rtk';

import type { ImsDataWrapperProps } from './SurfImsData';

export const ImsPortDetail: FC<ImsDataWrapperProps> = ({ children }) => {
    const [getImsPortDetail, { data }] = useLazyGetImsPortByImsPortQuery();

    return children(data, getImsPortDetail);
};
