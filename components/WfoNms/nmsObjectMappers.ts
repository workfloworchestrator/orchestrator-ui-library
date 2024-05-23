import {
    GraphQLSort,
    GraphqlFilter,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsServicesResponse } from '@/rtk/endpoints/nmsServices';
import { NmsService, NmsServiceListItem, NmsServiceStatus } from '@/types';

export const mapGraphQlSubscriptionsResultToPageInfo = (
    subscriptions: NmsServicesResponse,
) => subscriptions.pageInfo;

export const mapGraphQlSubscriptionsResultToServicesListItems = (
    subscriptions: NmsService[],
): NmsServiceListItem[] =>
    subscriptions.map((subscription: NmsService) => {
        const { description, product, subscriptionId } = subscription;
        return {
            description,
            subscriptionId,
            status: NmsServiceStatus.NOT_AVAILABLE,
            productType: product.productType,
        };
    });

const fieldMapper = (
    field: keyof NmsServiceListItem,
): keyof NmsServiceListItem => {
    switch (field) {
        case 'description':
            return 'description';
        case 'status':
            return 'status';
        case 'productType':
            return 'productType';
        default:
            return field;
    }
};

export const graphQlNmsServicesSortMapper = ({
    field,
    order,
}: GraphQLSort<NmsServiceListItem>): GraphQLSort<NmsServiceListItem> => ({
    field: fieldMapper(field),
    order,
});

export const graphQlNmsServicesFilterMapper = (
    data?: GraphqlFilter<NmsServiceListItem>[],
): GraphqlFilter<NmsServiceListItem>[] | undefined =>
    data?.map(({ field, value }) => ({
        field: fieldMapper(field),
        value,
    }));
