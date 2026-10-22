import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
    BaseQueryTypes,
    RootState,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';
import { ThunkDispatch, UnknownAction, createSelector } from '@reduxjs/toolkit';

import { ApiName, SubscriptionWithInUseBySubscriptions } from '@/types';

export const portVlansQuery = `
query PortVlans($subscriptionId: UUID!) {
  portVlans(subscriptionId: $subscriptionId) {
    description
    subscriptionId
    vlans
  }
}`;

export type VlansForPortSubscriptionQueryVariables = {
    subscriptionId: string;
};

type PortVlansItem = {
    description: string;
    subscriptionId: string;
    vlans: string;
};

type PortVlansApiResponse = {
    portVlans: PortVlansItem[];
};

const vlansForPortApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getVlansForPortSubscription: build.query<
            SubscriptionWithInUseBySubscriptions,
            VlansForPortSubscriptionQueryVariables
        >({
            query: (variables) => ({
                document: portVlansQuery,
                variables,
            }),
            transformResponse: (
                result: PortVlansApiResponse,
                _meta: unknown,
                arg: VlansForPortSubscriptionQueryVariables,
            ): SubscriptionWithInUseBySubscriptions => {
                return {
                    subscriptionId: arg.subscriptionId,
                    inUseBy: (result?.portVlans ?? []).map((item) => ({
                        subscriptionId: item.subscriptionId,
                        description: item.description,
                        saps: [
                            {
                                vlanrange: item.vlans,
                                portSubscriptionId: arg.subscriptionId,
                            },
                        ],
                        inUseBy: [],
                    })),
                };
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_NMS_API,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetVlansForPortSubscriptionQuery } = vlansForPortApi;

type PortVlansQueryResult = ReturnType<
    ReturnType<
        typeof vlansForPortApi.endpoints.getVlansForPortSubscription.select
    >
>;

export const useVlansForPortSubscriptions = (subscriptionIds: string[]) => {
    const dispatch =
        useDispatch<ThunkDispatch<RootState, unknown, UnknownAction>>();

    useEffect(() => {
        const requests = subscriptionIds.map((subscriptionId) =>
            dispatch(
                vlansForPortApi.endpoints.getVlansForPortSubscription.initiate({
                    subscriptionId,
                }),
            ),
        );

        return () => requests.forEach((request) => request.unsubscribe());
    }, [dispatch, subscriptionIds]);

    const selectPortVlans = useMemo(
        () =>
            createSelector(
                subscriptionIds.map((subscriptionId) =>
                    vlansForPortApi.endpoints.getVlansForPortSubscription.select(
                        {
                            subscriptionId,
                        },
                    ),
                ),
                (...results): Record<string, PortVlansQueryResult> =>
                    Object.fromEntries(
                        results.map((result, index) => [
                            subscriptionIds[index],
                            result,
                        ]),
                    ),
            ),
        [subscriptionIds],
    );

    const portVlans = useSelector(selectPortVlans);
    const retry = useCallback(
        (subscriptionId: string) =>
            dispatch(
                vlansForPortApi.endpoints.getVlansForPortSubscription.initiate(
                    { subscriptionId },
                    { subscribe: false, forceRefetch: true },
                ),
            ),
        [dispatch],
    );

    return {
        portVlans,
        isLoading: Object.values(portVlans).some((result) => result.isLoading),
        retry,
    };
};
