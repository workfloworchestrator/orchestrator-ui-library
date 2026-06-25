import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName } from '@/types';

export const zabbixAlarmsQuery = `
query getZabbixHostProblems($zabbix_host_id: String, $zabbix_filter: ZabbixFilterInput) {
  zabbixProblems(hostId: $zabbix_host_id, zabbixFilterType: $zabbix_filter) {
    severity
    eventid
    name
    source
    object
    objectid
    clock
    ns
    rClock
    r_eventid
    rNs
    correlationid
    userid
    acknowledged
    cause_eventid
    opdata
    suppressed
    urls
    tags {
      tag
      value
    }
  }
}
`;

export interface ZabbixAlarm {
    severity: string;
    eventid: string;
    name: string;
    source: string;
    object: string;
    objectid: string;
    clock: string;
    ns: string;
    rClock: string;
    r_eventid: string;
    rNs: string;
    correlationid: string;
    userid: string;
    acknowledged: string;
    cause_eventid: string;
    opdata: string;
    suppressed: string;
    urls: string[];
    tags: {
        tag: string;
        value: string;
    }[];
}

export interface ZabbixFilterInput {
    filter: {
        host: string[];
    };
}

export interface ZabbixAlarmsResponse {
    zabbixAlarms: ZabbixAlarm[];
}

export interface ZabbixAlarmsQueryVariables {
    zabbix_host_id?: string;
    zabbix_filter?: ZabbixFilterInput;
}

const alarmsApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getZabbixAlarms: builder.query<
            ZabbixAlarm[],
            ZabbixAlarmsQueryVariables
        >({
            query: (variables) => ({
                document: zabbixAlarmsQuery,
                variables,
            }),
            transformResponse: (response: {
                zabbixProblems: ZabbixAlarm[];
            }): ZabbixAlarm[] => {
                return response?.zabbixProblems ?? [];
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_NMS_API,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetZabbixAlarmsQuery } = alarmsApi;
