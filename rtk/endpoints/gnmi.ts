import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';
import { BaseQueryTypes } from '@orchestrator-ui/orchestrator-ui-components';

import { GnmiChassisDetails } from '@/types';

type GnmiChassisDetailsResults = {
    software_version: string;
    chassis_type: string;
    ipv4_loopback: string;
};

const gnmiApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getGnmiChassisDetails: build.query<
            GnmiChassisDetails,
            { target: string; gnmiBackendUrl: string }
        >({
            query: ({ target, gnmiBackendUrl }) => {
                return {
                    url: `${gnmiBackendUrl}/stats/nodes/${target}/info`,
                };
            },
            extraOptions: {
                baseQueryType: BaseQueryTypes.fetch,
            },
            transformResponse: (data: GnmiChassisDetailsResults) => ({
                softwareVersion: data.software_version,
                chassisType: data.chassis_type,
                ipv4Loopback: data.ipv4_loopback,
            }),
        }),
    }),
});

export const { useGetGnmiChassisDetailsQuery } = gnmiApi;
