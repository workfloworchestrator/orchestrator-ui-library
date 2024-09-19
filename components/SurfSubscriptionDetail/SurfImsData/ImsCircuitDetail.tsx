import { FC, useState } from 'react';

import { isArray } from 'lodash';

import { useLazyGetImsServiceByImsServiceIdQuery } from '@/rtk';

import type { ImsData, ImsDataWrapperProps } from './SurfImsData';
import { useAddEndpointDetails } from './useAddEndPointData';

export const ImsCircuitDetail: FC<ImsDataWrapperProps> = ({ children }) => {
    const [imsData, setImsData] = useState<ImsData>();
    const [getImsCircuitDetail] = useLazyGetImsServiceByImsServiceIdQuery();
    const { addEndPointDetails } = useAddEndpointDetails(setImsData);

    const trigger = (imsId: string) => {
        getImsCircuitDetail(imsId).then(({ data }) => {
            if (data) {
                const imsData = data as ImsData;
                setImsData(imsData);

                if (
                    imsData &&
                    imsData.endpoints &&
                    isArray(imsData.endpoints)
                ) {
                    imsData.endpoints.forEach((endpoint) =>
                        addEndPointDetails(endpoint),
                    );
                }
            }
        });
    };

    return children(imsData, trigger);
};
