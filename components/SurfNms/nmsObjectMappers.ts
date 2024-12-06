import { first } from 'lodash';

import {
    GraphQLSort,
    GraphqlFilter,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsPortTableExpandedRowColumns } from '@/components/SurfNms/SurfNmsChassisDetailPage';
import { NmsServicesResponse } from '@/rtk/endpoints/nmsServices';
import {
    InUseBySubscription,
    NmsChassisListItem,
    NmsChassisPort,
    NmsChassisSubscription,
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
    subscriptions: NmsChassisSubscription[],
): NmsChassisListItem[] => {
    return subscriptions.map((subscription: NmsChassisSubscription) => ({
        location: subscription.node.nodeLocation,
        description: subscription.description,
        status: subscription.status,
        subscriptionId: subscription.subscriptionId,
        note: subscription.note,
    }));
};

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

// Todo --- For dev purposes (remove when opening PR)
// export type SubscriptionWithInUseBySubscriptions = {
//     subscriptionId: string;
//     inUseBy: InUseBySubscription[]; // 10 of these
// };
//
// export type InUseBySubscription = {
//     subscriptionId: string;
//     description: string;
//     saps: Sap[];
//     inUseBy: string[];
// };

// TODO: This function probably should be recursive due to new requirement, see word doc
export const mapNmsSubscriptionToNmsVlanListItems = (
    subscriptionWithInUseBy?: SubscriptionWithInUseBySubscriptions,
): NmsPortTableExpandedRowColumns[] => {
    console.log(
        'mapNmsSubscriptionToNmsVlanListItems (start)',
        subscriptionWithInUseBy,
    );

    if (!subscriptionWithInUseBy) {
        return [];
    }
    const { inUseBy } = subscriptionWithInUseBy;

    // listing all 10 items, missing the inUseBy data here
    console.log('mapNmsSubscriptionToNmsVlanListItems (before flatMap)', {
        inUseBy,
    });

    return inUseBy.flatMap((subscription: InUseBySubscription) => {
        const {
            saps,
            description,
            subscriptionId,
            inUseBy: inUseBySubscriptionIds,
        } = subscription;

        const updatedInUseBy: InUseBySubscription[] = inUseBySubscriptionIds
            .map((inUseBySubscriptionId) =>
                inUseBy.find((i) => i.subscriptionId === inUseBySubscriptionId),
            )
            .filter((i) => i !== undefined);

        // Todo: note -- the saps are already filtered, therefore the mappedInUseBy will always contain empty SAPS
        // To solve this, the filtering should NOT happen in the api-transform function
        const mappedInUseBy = mapNmsSubscriptionToNmsVlanListItems({
            subscriptionId: subscriptionId,
            inUseBy: updatedInUseBy,
        });

        console.log(
            `Subscription ${subscriptionId} has ${updatedInUseBy.length} inUseBy's`,
            updatedInUseBy,
            mappedInUseBy,
        );

        return saps?.flatMap((sap: Sap) => {
            return {
                description: description,
                status: NmsServiceStatus.NOT_AVAILABLE,
                vlanRange: sap.vlanrange,
                subscriptionId: subscriptionId,
                inUseBy: mappedInUseBy, // NmsPortTableExpandedRowColumns[]
            };
        });
    });
};

export const mapSubscriptionsToNmsCustomersPortListItems = (
    subscriptions: NmsChassisSubscription[],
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
): keyof NmsChassisSubscription => {
    switch (field) {
        case 'status':
            return 'status';
        case 'location':
            return 'node';
    }
    return 'description';
};

export const graphQlNmsChassisSortMapper = ({
    field,
    order,
}: GraphQLSort<NmsChassisListItem>): GraphQLSort<NmsChassisSubscription> => ({
    field: chassisFieldMapper(field),
    order,
});

export const graphQlNmsChassisFilterMapper = (
    data?: GraphqlFilter<NmsChassisListItem>[],
): GraphqlFilter<NmsChassisSubscription>[] | undefined => {
    return data?.map(({ field, value }) => ({
        field: chassisFieldMapper(field),
        value,
    }));
};
