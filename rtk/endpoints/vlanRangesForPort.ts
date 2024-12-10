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
query VlansForPortSubscription($id: ID!, $inUseBySubscriptionStatusFilter: [String!]) {
  subscription(id: $id) {
    subscriptionId
    inUseBy(filter: { statuses: $inUseBySubscriptionStatusFilter,  recurseProductTypes: ["Port"], recurseDepthLimit: 10}) {
      __typename
      subscriptionId
      description
      product {
        type
      }
      inUseBy {
        subscriptionId
      }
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
      ... on Sn8MscSubscription {
        ports: port {
          serviceTag
          portSubscriptionId
        }
      }
      ... on IpPeerPortSubscription {
        ipPeerPortBlock {
          sap {
            portSubscriptionId
            vlanrange
          }
        }
      }
      ... on Sn8AggregatedServicePortSubscription {
        port {
          portSubscriptionId
        }
      }
      ... on Sn8IpStaticSubscription {
        vc {
          sap {
            sap {
              vlanrange
              portSubscriptionId
            }
          }
        }
      }
      ... on NsiLightPathSubscription {
        vc {
          saps {
            vlanrange
            portSubscriptionId
          }
        }
      }
      ... on FwSubscription {
        firewall {
          l3Endpoints {
            saps {
              vlanrange
              portSubscriptionId
            }
          }
          l2Endpoints {
            esis {
              saps {
                vlanrange
                portSubscriptionId
              }
            }
          }
        }
      }   
      ... on NsistpSubscription {
        settings {
          sap {
            portSubscriptionId
            vlanrange
          }
        }
      }
    }
  }
}`;

export type VlansForPortSubscriptionQueryVariables = {
    id: string;
    inUseBySubscriptionStatusFilter: string;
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
    __typename: string;
    [key: string]: InUseBySubscriptionChild | string;
} & {
    inUseBy: {
        subscriptionId: string;
    }[];
};

type InUseBySubscriptionChild = {
    [key: string]:
        | InUseBySubscriptionChild
        | InUseBySubscriptionChild[]
        | Sap[]
        | Sap;
};

const VLAN_RANGE_NOT_AVAILABLE = 'n/a';
const AGGSP_TYPENAME = 'Sn8AggregatedServicePortSubscription';

const parseObject = (obj: InUseBySubscriptionChild | Sap): Sap[] => {
    if ('portSubscriptionId' in obj) {
        if (obj.serviceTag) {
            return [{ ...obj, vlanrange: obj.serviceTag } as Sap];
        } else if (!obj.vlanrange) {
            return [{ ...obj, vlanrange: VLAN_RANGE_NOT_AVAILABLE } as Sap];
        }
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

                const allSubscriptionIds: string[] = inUseBy.map(
                    (inUseBySubscription) => inUseBySubscription.subscriptionId,
                );

                const inUseBySubscriptions: InUseBySubscription[] = inUseBy.map(
                    (inUseBySubscriptionFromApi) => {
                        if (
                            inUseBySubscriptionFromApi.__typename ===
                            AGGSP_TYPENAME
                        ) {
                            return {
                                description:
                                    inUseBySubscriptionFromApi.description,
                                saps: [
                                    {
                                        vlanrange: VLAN_RANGE_NOT_AVAILABLE,
                                        portSubscriptionId:
                                            inUseBySubscriptionFromApi.subscriptionId,
                                    },
                                ],
                                subscriptionId:
                                    inUseBySubscriptionFromApi.subscriptionId,
                                inUseBy: inUseBySubscriptionFromApi.inUseBy.map(
                                    (subscription) =>
                                        subscription.subscriptionId,
                                ),
                            };
                        }

                        const { description, inUseBy, ...rest } =
                            inUseBySubscriptionFromApi;

                        const saps = Object.entries(rest).flatMap(
                            (keyValue) => {
                                if (typeof keyValue[1] === 'string') {
                                    return [];
                                }
                                return parseObject(keyValue[1]);
                            },
                        );

                        // Keeping only saps that have any relation to any of the listed subscriptions
                        const filteredSaps = saps.filter((sap) =>
                            [...allSubscriptionIds, subscriptionId].includes(
                                sap.portSubscriptionId,
                            ),
                        );

                        return {
                            description,
                            saps: filteredSaps,
                            subscriptionId:
                                inUseBySubscriptionFromApi.subscriptionId,
                            inUseBy: inUseBy.map(
                                (subscription) => subscription.subscriptionId,
                            ),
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
