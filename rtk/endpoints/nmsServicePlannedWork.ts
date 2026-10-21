import {
    BaseGraphQlResult,
    BaseQueryTypes,
    GraphqlQueryVariables,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, Impact, ServiceTicketListColumns } from '@/types';

const cimNotificationFragment = `
  fragment NotificationFields on Notification {
    id
    category
    heading
    impact
    planTimestamp
    urgency
    tags
    updates {
      description
      timestamp
      language
    }

    # Use non-deprecated fields
    startDate
    endDate
    processState
    titleEn
  }
`;

export const cimNotificationsSubscription = `
query CimNotificationsSubscription($subscriptionId: UUID!, $beginTimestamp: DateTime!) {
  notifications(filterBy: { subscriptionId: $subscriptionId, beginTimestamp: $beginTimestamp }) {
    page {
      ...NotificationFields
    }
  }
}
`;

export const cimAllNotifications = `
query CimNotifications($first: Int!, $after: Int!, $filterBy: [GraphqlFilter!]) {
  notifications(first: $first, after: $after, filterBy: $filterBy) {
    page {
      ...NotificationFields
    }
  }
}
`;

export type PlannedWorkUpdate = {
    language: string;
    description: string;
    timestamp: string;
};

export enum PlannedWorkCategory {
    PLANNEDWORK = 'PLANNEDWORK',
    MALFUNCTION = 'MALFUNCTION',
}

// Type for representing a single notification
export type NmsPlannedWork = {
    id: string;
    category: PlannedWorkCategory;
    heading: string;
    impact: Impact;
    planTimestamp: string | null;
    urgency: string;
    tags: string[];
    updates: PlannedWorkUpdate[];
    startDate: string;
    endDate: string | null;
    processState: string;
    titleEn: string;
};

export type NotificationsResponse = {
    notifications: {
        page: NmsPlannedWork[];
    };
} & BaseGraphQlResult;

const servicesPlannedWorkApi = orchestratorApi.injectEndpoints({
    endpoints: (builder) => ({
        getPlannedWorkForService: builder.query({
            query: (variables) => ({
                document:
                    cimNotificationsSubscription + cimNotificationFragment,
                variables,
            }),
            transformResponse: (response: NotificationsResponse) => {
                return response?.notifications?.page;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_NMS_API,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
        getAllPlannedWorks: builder.query<
            NmsPlannedWork[],
            Pick<
                GraphqlQueryVariables<ServiceTicketListColumns>,
                'first' | 'after' | 'filterBy'
            >
        >({
            query: (variables) => ({
                document: cimAllNotifications + cimNotificationFragment,
                variables,
            }),
            transformResponse: (response: NotificationsResponse) => {
                return response.notifications?.page;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_CIM,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetPlannedWorkForServiceQuery, useGetAllPlannedWorksQuery } =
    servicesPlannedWorkApi;
