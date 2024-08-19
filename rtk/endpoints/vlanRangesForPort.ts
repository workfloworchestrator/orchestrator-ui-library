import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ApiName,
    InUseBySubscription,
    Sap,
    SubscriptionWithInUseBySubscriptions,
} from '@/types';

export const vlansForPortSubscription = `
query VlansForPortSubscription($id: ID!) {
    subscription(id: $id) {
        subscriptionId
        inUseBy {
            description
            subscriptionId
            ... on Sn8LightPathSubscription {
                vc {
                    saps {
                        vlanrange
                        portSubscriptionId
                    }
                }
            }
            ... on Sn8LightPathRedundantSubscription {
                lrss {
                    vcs {
                        saps {
                            vlanrange
                            portSubscriptionId
                        }
                    }
                }
            }
            ... on Sn8IpBgpSubscription {
                vc {
                    saps {
                        sap {
                            vlanrange
                            portSubscriptionId
                        }
                    }
                }
            }
            ... on Sn8L2VpnSubscription {
                vc {
                    esis {
                        saps {
                            vlanrange
                            portSubscriptionId
                        }
                    }
                }
            }
            ... on Sn8L3VpnSubscription {
                vc {
                    saps {
                        sap {
                            vlanrange
                            portSubscriptionId
                        }
                    }
                }
            }
        }
    }
}`;

export type VlansForPortSubscriptionQueryVariables = {
    id: string;
};

type VlansForPortSubscriptionResponse = {
    subscription: {
        subscriptionId: string;
        inUseBy: InUseBySubscriptionFromApi[];
    };
};

type InUseBySubscriptionFromApi = {
    description: string;
    subscriptionId: string;
    [key: string]: InUseBySubscriptionChild | string;
};

type InUseBySubscriptionChild = {
    [key: string]:
        | InUseBySubscriptionChild
        | InUseBySubscriptionChild[]
        | Sap[]
        | Sap;
};

const parseObject = (obj: InUseBySubscriptionChild | Sap): Sap[] => {
    if ('vlanrange' in obj && 'portSubscriptionId' in obj) {
        return [obj as Sap];
    }
    const values = Object.values(obj);
    return values.flatMap((value) => {
        if (typeof value === 'object' && !Array.isArray(value)) {
            return parseObject(value);
        } else if (Array.isArray(value)) {
            return value.flatMap((item) => {
                return parseObject(item);
            });
        }
        return [];
    });
};

const vlansForPortApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getVlansForPortSubscription: build.query<
            SubscriptionWithInUseBySubscriptions,
            VlansForPortSubscriptionQueryVariables
        >({
            query: (variables) => ({
                document: vlansForPortSubscription,
                variables,
            }),
            transformResponse: (
                result: VlansForPortSubscriptionResponse,
            ): SubscriptionWithInUseBySubscriptions => {
                const { subscription } = result;
                const { inUseBy, subscriptionId } = subscription;
                const inUseBySubscriptions: InUseBySubscription[] = inUseBy.map(
                    (item) => {
                        const entries = Object.entries(item);
                        const entriesWithoutDescription = entries.filter(
                            (i) => i[0] !== 'description',
                        );
                        const saps = entriesWithoutDescription.flatMap(
                            (keyValue) => {
                                if (typeof keyValue[1] === 'string') {
                                    return [];
                                }
                                return parseObject(keyValue[1]);
                            },
                        );
                        const filteredSaps = saps.filter(
                            (sap) => sap.portSubscriptionId === subscriptionId,
                        );
                        return {
                            description: item.description,
                            saps: filteredSaps,
                            subscriptionId: item.subscriptionId,
                        };
                    },
                );
                return {
                    subscriptionId: subscriptionId,
                    inUseBy: inUseBySubscriptions,
                };
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_FEDERATION,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetVlansForPortSubscriptionQuery } = vlansForPortApi;
