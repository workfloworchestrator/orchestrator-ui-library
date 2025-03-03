import {
    BaseGraphQlResult,
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName, Impact } from '@/types';

const cimNotificationFragment = `
    fragment NotificationFields on Notification {
      category
      endTimestamp
      heading
      id
      impact
      planTimestamp
      startTimestamp
      status
      summary
      tags
      urgency
    }
`;

export const cimNotificationsSubscription = `
query CimNotificationsSubscription($subscriptionIds: [UUID!]) {
  notifications(filter: {subscriptionIds: $subscriptionIds}) {
    ...NotificationFields
  }
}
`;

export const cimAllNotifications = `
query CimNotifications {
  notifications {
    ...NotificationFields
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
    category: PlannedWorkCategory;
    endTimestamp: string | null;
    heading: string;
    id: string;
    impact: Impact;
    planTimestamp: string | null;
    startTimestamp: string;
    status: string;
    summary: string;
    tags: string[];
    updates: PlannedWorkUpdate[];
    urgency: string;
};

export type NotificationsResponse = {
    notifications: NmsPlannedWork[];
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
                return response.notifications;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_FEDERATION,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
        getAllPlannedWorks: builder.query<NmsPlannedWork[], void>({
            query: () => ({
                document: cimAllNotifications + cimNotificationFragment,
            }),
            transformResponse: (response: NotificationsResponse) => {
                return response.notifications;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_FEDERATION,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetPlannedWorkForServiceQuery, useGetAllPlannedWorksQuery } =
    servicesPlannedWorkApi;
