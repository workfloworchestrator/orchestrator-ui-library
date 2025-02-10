import { orchestratorApi } from '@orchestrator-ui/orchestrator-ui-components';
import { BaseQueryTypes } from '@orchestrator-ui/orchestrator-ui-components';

import { GnmiChassisDetails } from '@/types';

// Until we have a development environment that has gnmi data we will use the production endpoint
const GNMI_ENDPOINT = 'https://api.automation.surf.net/gnmi/nodes';

type GnmiChassisDetailsResults = {
    software_version: string;
    chassis_type: string;
    ipv4_loopback: string;
};

const gnmiApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getGnmiChassisDetails: build.query<
            GnmiChassisDetails,
            { target: string }
        >({
            query: ({ target }) => {
                return {
                    url: `${GNMI_ENDPOINT}/${target}/info`,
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
