import { FC } from 'react';

import { useLazyGetImsNodeByIdQuery } from '@/rtk';

import type { ImsDataWrapperProps } from './SurfImsData';

export const ImsNodeDetail: FC<ImsDataWrapperProps> = ({ children }) => {
    const [getImsNodeDetail, { data }] = useLazyGetImsNodeByIdQuery();

    return children(data, getImsNodeDetail);
};
