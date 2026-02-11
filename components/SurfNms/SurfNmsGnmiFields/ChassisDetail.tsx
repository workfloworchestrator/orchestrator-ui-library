import React, { FC } from 'react';

import { EuiLoadingSpinner } from '@elastic/eui';

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges';
import { useGetSurfConfig } from '@/contexts';
import { useGetGnmiChassisDetailsQuery } from '@/rtk';
import { GnmiChassisDetails, NmsServiceStatus } from '@/types';

interface SurfNmsGnmiFieldsChassisDetailProps {
    field: keyof GnmiChassisDetails;
    chassisName: string;
}

export const SurfNmsGnmiFieldsChassisDetail: FC<
    SurfNmsGnmiFieldsChassisDetailProps
> = ({ field, chassisName }) => {
    const { gnmiBackendUrl } = useGetSurfConfig();
    const { isFetching, isError, data } = useGetGnmiChassisDetailsQuery({
        target: `${chassisName}.dcn.surf.net`,
        gnmiBackendUrl: `${gnmiBackendUrl}/gnmi/nodes`,
    });

    return (
        (isError && (
            <SurfNmsServiceStatusBadge
                serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
            />
        )) ||
        (isFetching && <EuiLoadingSpinner />) ||
        (data && data[field])
    );
};
