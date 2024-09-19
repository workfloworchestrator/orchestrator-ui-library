import { isArray } from 'lodash';

import {
    useLazyGetImsInternalPortByImsPortQuery,
    useLazyGetImsPortByImsPortQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
} from '@/rtk';

import { ImsData, ImsEndpoint, ImsEndpointTypes } from './SurfImsData';

export const useAddEndpointDetails = (
    setImsData: React.Dispatch<React.SetStateAction<ImsData | undefined>>,
) => {
    const [getImsPortDetail] = useLazyGetImsPortByImsPortQuery();
    const [getImsCircuitDetail] = useLazyGetImsServiceByImsServiceIdQuery();
    const [getImsInternalPortDetail] =
        useLazyGetImsInternalPortByImsPortQuery();

    const getImsDataFunctionByType = (type: ImsEndpointTypes) => {
        switch (type) {
            case ImsEndpointTypes.PORT:
                return getImsPortDetail;
            case ImsEndpointTypes.INTERNAL_PORT:
                return getImsInternalPortDetail;
            case ImsEndpointTypes.SERVICE:
                return getImsCircuitDetail;
            default:
                return null;
        }
    };
    const addEndPointDetails = (endpoint: ImsEndpoint) => {
        if (!endpoint.id) return {};

        const imsDataFunction = getImsDataFunctionByType(endpoint.type);

        if (imsDataFunction) {
            imsDataFunction(endpoint.id).then((result) => {
                if (result.data) {
                    const endpointData = result.data as ImsEndpoint;
                    setImsData((previousData) => {
                        return mergeEndpointIntoData(
                            endpointData,
                            previousData,
                        );
                    });
                }
            });
        }
    };

    return {
        addEndPointDetails,
    };
};

const mergeEndpointIntoData = (
    endPointData: ImsEndpoint,
    previousData: ImsData | undefined,
) => {
    const currentEndPoints = previousData?.endpoints;
    return previousData
        ? {
              ...previousData,
              endpoints:
                  currentEndPoints && isArray(currentEndPoints)
                      ? currentEndPoints.map((currentEndPoint) => {
                            if (currentEndPoint.id === endPointData.id) {
                                return endPointData;
                            }
                            return currentEndPoint;
                        })
                      : [],
          }
        : undefined;
};
