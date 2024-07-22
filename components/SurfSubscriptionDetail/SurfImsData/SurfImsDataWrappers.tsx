import React, { FC, useState } from 'react';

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

// IMS data contains more but it's left out for brevity.
interface ImsData {
    endpoints?: ImsEndpoint[];
    id: string;
}

// Endpoints contains more data but it's left out for brevity.
interface ImsEndpoint {
    id: string;
}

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
    const [data, setData] = useState<ImsData>();
    const [getImsCircuitDetail] = useLazyGetImsServiceByImsServiceIdQuery();

    const mergeEndpointIntoData = (endpoint: ImsEndpoint) => {
        setData((previousData) => {
            const currentEndPoints = previousData?.endpoints;
            return previousData
                ? {
                      ...previousData,
                      endpoints:
                          currentEndPoints && currentEndPoints.length > 0
                              ? currentEndPoints.map((currentEndPoint) => {
                                    if (currentEndPoint.id === endpoint.id) {
                                        return endpoint;
                                    }
                                    return currentEndPoint;
                                })
                              : [],
                  }
                : undefined;
        });
    };

    const getImsEndpointDetail = (id: string) => {
        if (!id) return {};
        getImsCircuitDetail(id).then((result) => {
            if (result.data) {
                const endpointData = result.data as ImsData;
                mergeEndpointIntoData(endpointData);
            }
        });
    };

    const trigger = (imsId: string) => {
        getImsCircuitDetail(imsId).then((result) => {
            if (result.data) {
                const data = result.data as ImsData;
                setData(data);
                if (data && data.endpoints && Array.isArray(data.endpoints)) {
                    data.endpoints.forEach((endpoint) =>
                        getImsEndpointDetail(endpoint.id),
                    );
                }
            }
        });
    };

    return children(data, trigger);
};
