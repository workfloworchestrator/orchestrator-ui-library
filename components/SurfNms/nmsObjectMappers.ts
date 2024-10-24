import { first } from 'lodash';

import {
    GraphQLSort,
    GraphqlFilter,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsPortTableExpandedRowColumns } from '@/components/SurfNms/SurfNmsChassisDetailPage';
import { NmsServicesResponse } from '@/rtk/endpoints/nmsServices';
import {
    InUseBySubscription,
    NmsChassis,
    NmsChassisListItem,
    NmsChassisPort,
    NmsCustomerDetailPortsListItem,
    NmsPortTableColumns,
    NmsService,
    NmsServiceListItem,
    NmsServiceStatus,
    Sap,
    SubscriptionWithInUseBySubscriptions,
} from '@/types';

export const mapGraphQlSubscriptionsResultToPageInfo = (
    subscriptions: NmsServicesResponse,
) => subscriptions.pageInfo;

export const mapGraphQlSubscriptionsResultToServicesListItems = (
    subscriptions: NmsService[],
): NmsServiceListItem[] =>
    subscriptions.map((subscription: NmsService) => {
        const { description, product, subscriptionId, customer, note } =
            subscription;
        return {
            description,
            subscriptionId,
            status: NmsServiceStatus.NOT_AVAILABLE,
            productType: product.productType,
            customer: customer,
            note,
        };
    });

export const mapGraphQlSubscriptionsResultToChassisListItems = (
    subscriptions: NmsChassis[],
): NmsChassisListItem[] =>
    subscriptions.map((subscription: NmsChassis) => {
        const { description, node, status, subscriptionId, note } =
            subscription;
        return {
            description,
            status,
            location: node?.nodeLocation,
            subscriptionId,
            note,
        };
    });

export const mapNmsPortsToNmsPortTableListItems = (
    ports: NmsChassisPort[],
): NmsPortTableColumns[] =>
    ports.map((port) => ({
        patch: port.patch,
        description: port.description,
        port: port.name,
        speed: port.speed,
        status: NmsServiceStatus.NOT_AVAILABLE,
        subscriptionId: port.subscriptionId,
        productType: port.subscription?.product.type,
        isInMaintenanceMode:
            first(port.subscription?.productBlocks)?.resourceTypes
                .maintenance_mode ?? false,
    }));

export const mapNmsSubscriptionToNmsVlanListItems = (
    subscriptionWithInUseBy?: SubscriptionWithInUseBySubscriptions,
): NmsPortTableExpandedRowColumns[] => {
    if (!subscriptionWithInUseBy) {
        return [];
    }
    const { inUseBy } = subscriptionWithInUseBy;

    return inUseBy?.flatMap((subscription: InUseBySubscription) => {
        const { saps, description, subscriptionId } = subscription;
        return saps?.flatMap((sap: Sap) => {
            return {
                description: description,
                status: NmsServiceStatus.NOT_AVAILABLE,
                vlanRange: sap.vlanrange,
                subscriptionId: subscriptionId,
            };
        });
    });
};

export const mapSubscriptionsToNmsCustomersPortListItems = (
    subscriptions: NmsChassis[],
): NmsCustomerDetailPortsListItem[] => {
    return subscriptions.flatMap((subscription) => {
        const { node, subscriptionId } = subscription;
        return node.chassis.ports.map((port) => {
            return {
                node: node.chassis.name,
                description: port.description,
                device: port.name,
                patch: port.patch,
                speed: port.speed,
                status: NmsServiceStatus.NOT_AVAILABLE,
                subscriptionId: subscriptionId,
                portSubscriptionId: port.subscriptionId,
            };
        });
    });
};

const serviceFieldMapper = (
    field: keyof NmsServiceListItem,
): keyof NmsServiceListItem => {
    switch (field) {
        case 'description':
            return 'description';
        case 'productType':
            return 'productType';
        case 'customer':
            // Backend concatenates object name with the key, e.g. customer.shortcode becomes customerShortcode
            return 'customerShortcode' as keyof NmsServiceListItem;
        default:
            return field;
    }
};

export const graphQlNmsServicesSortMapper = ({
    field,
    order,
}: GraphQLSort<NmsServiceListItem>): GraphQLSort<NmsServiceListItem> => ({
    field: serviceFieldMapper(field),
    order,
});

export const graphQlNmsServicesFilterMapper = (
    data?: GraphqlFilter<NmsServiceListItem>[],
): GraphqlFilter<NmsServiceListItem>[] | undefined =>
    data?.map(({ field, value }) => ({
        field: serviceFieldMapper(field),
        value,
    }));

const chassisFieldMapper = (
    field: keyof NmsChassisListItem,
): keyof NmsChassis => {
    switch (field) {
        case 'description':
            return 'description';
        case 'status':
            return 'status';
        case 'location':
            return 'node';
        default:
            return field;
    }
};

export const graphQlNmsChassisSortMapper = ({
    field,
    order,
}: GraphQLSort<NmsChassisListItem>): GraphQLSort<NmsChassis> => ({
    field: chassisFieldMapper(field),
    order,
});

export const graphQlNmsChassisFilterMapper = (
    data?: GraphqlFilter<NmsChassisListItem>[],
): GraphqlFilter<NmsChassis>[] | undefined => {
    return data?.map(({ field, value }) => ({
        field: chassisFieldMapper(field),
        value,
    }));
};
