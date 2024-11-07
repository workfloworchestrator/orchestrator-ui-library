import React, { FC } from 'react';

import { EuiLoadingSpinner } from '@elastic/eui';

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges';
import { useGetGnmiChassisDetailsQuery } from '@/rtk';
import { GnmiChassisDetails, NmsServiceStatus } from '@/types';

interface SurfNmsGnmiFieldsChassisDetailProps {
    field: keyof GnmiChassisDetails;
    chassisName: string;
}

export const SurfNmsGnmiFieldsChassisDetail: FC<
    SurfNmsGnmiFieldsChassisDetailProps
> = ({ field, chassisName }) => {
    const { isFetching, isError, data } = useGetGnmiChassisDetailsQuery({
        target: `${chassisName}.dcn.surf.net`,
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
