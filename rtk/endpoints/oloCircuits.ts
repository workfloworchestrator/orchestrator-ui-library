import {
    BaseGraphQlResult,
    BaseQueryTypes,
    GraphQlResultPage,
    GraphqlQueryVariables,
    WfoGraphqlErrorsMeta,
    handleGraphqlMetaErrors,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName } from '@/types';

export const imsOloCircuitList = `
query ImsOloCircuitList(
    $first: Int
    $after: Int
    $sortBy: [GraphqlSort!]
    $query: String
) {
    imsOloCircuitList(
        first: $first
        after: $after
        sortBy: $sortBy
        query: $query
    ) {
        page {
            id
            name
            corelinkCount
            corelinks {
                subscriptionId
                description
                maintenanceMode
            }
            vendors
            siteA
            siteB
            status
            lengthM
            circuitId
            circuit
        }
        pageInfo {
            totalItems
            startCursor
            endCursor
            hasNextPage
            hasPreviousPage
        }
    }
}
`;

export type OloCircuit = {
    id: number;
    name: string;
    corelinkCount: number | null;
    corelinks: {
        subscriptionId: string;
        description: string;
        maintenanceMode: boolean;
    }[];
    vendors: string[];
    siteA: string | null;
    siteB: string | null;
    status?: string | null;
    lengthM: number | null;
    circuitId: number | null;
    circuit: string | null;
};

export type OloCircuitListResponse = {
    circuits: OloCircuit[];
} & BaseGraphQlResult;

export type OloCircuitQueryVariables = GraphqlQueryVariables<OloCircuit>;

type ImsOloCircuitListResult = {
    imsOloCircuitList: GraphQlResultPage<OloCircuit>;
};

const isImsOloCircuitListResult = (
    response: unknown,
): response is ImsOloCircuitListResult =>
    typeof response === 'object' &&
    response !== null &&
    typeof (response as Partial<ImsOloCircuitListResult>).imsOloCircuitList ===
        'object' &&
    (response as Partial<ImsOloCircuitListResult>).imsOloCircuitList !== null &&
    Array.isArray((response as ImsOloCircuitListResult).imsOloCircuitList.page);

const oloCircuitsApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getOloCircuits: build.query<
            OloCircuitListResponse,
            OloCircuitQueryVariables
        >({
            query: (variables) => ({
                document: imsOloCircuitList,
                variables,
            }),
            transformResponse: (
                response: unknown,
                meta: WfoGraphqlErrorsMeta,
            ): OloCircuitListResponse => {
                if (!isImsOloCircuitListResult(response)) {
                    handleGraphqlMetaErrors(
                        { errors: meta?.errors ?? [] },
                        true,
                    );

                    throw new Error(
                        'OLO circuit list response is missing or malformed',
                    );
                }

                return {
                    circuits: response.imsOloCircuitList.page,
                    pageInfo: response.imsOloCircuitList.pageInfo || {},
                };
            },
            extraOptions: {
                baseQueryType: BaseQueryTypes.graphql,
                apiName: ApiName.GRAPHQL_NMS_API,
            },
        }),
    }),
});

export const { useGetOloCircuitsQuery } = oloCircuitsApi;
