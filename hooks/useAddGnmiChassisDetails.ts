import { mergeGnmiDataIntoItem } from '@/components/SurfNms/utils';
import { useGetGnmiChassisDetailsQuery } from '@/rtk';
import type { NmsChassisDetail } from '@/types';

interface AddGnmiChassisDetailsResponse {
    chassisDetailWithGnmiInfo: NmsChassisDetail;
    isGnmiFetching: boolean;
    isGnmiError: boolean;
}
// Example production target target = 'ut042a-jnx-02.dcn.surf.net'; // Nodes in the dev environment dont have gnmi data, we call a node in the production cluster for now
export const useAddGnmiChassisDetails = (
    chassisDetail: NmsChassisDetail,
    chassisName: string,
): AddGnmiChassisDetailsResponse => {
    const { isFetching, isError, data } = useGetGnmiChassisDetailsQuery({
        target: `${chassisName}.dcn.surf.net`,
    });

    const chassisDetailWithGnmiInfo = data
        ? mergeGnmiDataIntoItem<NmsChassisDetail>(chassisDetail, data)
        : chassisDetail;

    return {
        chassisDetailWithGnmiInfo,
        isGnmiFetching: isFetching,
        isGnmiError: isError,
    };
};
