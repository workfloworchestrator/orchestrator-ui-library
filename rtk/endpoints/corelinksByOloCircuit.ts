import {
    BaseQueryTypes,
    WfoGraphqlErrorsMeta,
    handleGraphqlMetaErrors,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ApiName } from '@/types';

export const corelinksByOloCircuitQuery = `
query CorelinksByOloCircuit($oloCircuitId: Int!) {
    corelinksByOloCircuit(oloCircuitId: $oloCircuitId) {
        subscriptionId
        description
        maintenanceMode
    }
}`;

export type Corelink = {
    subscriptionId: string;
    description: string;
    maintenanceMode: boolean;
};

type CorelinksByOloCircuitApiResponse = {
    corelinksByOloCircuit: Corelink[];
};

export type CorelinksByOloCircuitQueryVariables = {
    oloCircuitId: number;
};

const isCorelinksByOloCircuitApiResponse = (
    response: unknown,
): response is CorelinksByOloCircuitApiResponse =>
    typeof response === 'object' &&
    response !== null &&
    Array.isArray(
        (response as Partial<CorelinksByOloCircuitApiResponse>)
            .corelinksByOloCircuit,
    );

const corelinksByOloCircuitApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getCorelinksByOloCircuit: build.query<
            Corelink[],
            CorelinksByOloCircuitQueryVariables
        >({
            query: (variables) => ({
                document: corelinksByOloCircuitQuery,
                variables,
            }),
            transformResponse: (
                response: CorelinksByOloCircuitApiResponse,
                meta: WfoGraphqlErrorsMeta,
            ): Corelink[] => {
                if (!isCorelinksByOloCircuitApiResponse(response)) {
                    handleGraphqlMetaErrors(
                        { errors: meta?.errors ?? [] },
                        true,
                    );

                    throw new Error(
                        'Corelinks response is missing or malformed',
                    );
                }

                return response.corelinksByOloCircuit;
            },
            extraOptions: {
                apiName: ApiName.GRAPHQL_NMS_API,
                baseQueryType: BaseQueryTypes.graphql,
            },
        }),
    }),
});

export const { useGetCorelinksByOloCircuitQuery } = corelinksByOloCircuitApi;
