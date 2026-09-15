import {
    ProductLifecycleStatus,
    SubscriptionStatus,
} from '@orchestrator-ui/orchestrator-ui-components';

import { FlatProductBlock } from '@/rtk/endpoints/nmsServiceProductBlocks';

import { NmsProductBlockType } from './types';
import type {
    NmsNestedProductBlock,
    NmsProductBlockInstanceValues,
} from './types';

const getProductBlockType = (tags: string[]): NmsProductBlockType => {
    const typeTag = tags[0];
    if (
        Object.values(NmsProductBlockType).includes(
            typeTag as NmsProductBlockType,
        )
    ) {
        return typeTag as NmsProductBlockType;
    }
    return NmsProductBlockType.UNKNOWN;
};

const getProductBlockInstanceValues = (
    productBlock: FlatProductBlock,
): NmsProductBlockInstanceValues => {
    const keyValuePairs = productBlock.kv.reduce(
        (keyValueObject, keyValue) => {
            switch (keyValue.__typename) {
                case 'StrKeyValueType':
                    keyValueObject[keyValue.key] = keyValue.strValue;
                    break;
                case 'IntKeyValueType':
                    keyValueObject[keyValue.key] = keyValue.intValue;
                    break;
                case 'BoolKeyValueType':
                    keyValueObject[keyValue.key] = keyValue.boolValue;
                    break;
                default:
                    break;
            }
            return keyValueObject;
        },
        {} as Record<string, string | number | boolean | null>,
    );

    switch (getProductBlockType(productBlock.tags)) {
        case NmsProductBlockType.SUBSCRIPTION:
            return {
                type: NmsProductBlockType.SUBSCRIPTION,
                subscriptionId: keyValuePairs['subscriptionId'] as string,
                customerId: keyValuePairs['customerId'] as string,
                description: keyValuePairs['description'] as string,
                status: keyValuePairs['status'] as SubscriptionStatus,
            };
        case NmsProductBlockType.CUSTOMER:
            return {
                type: NmsProductBlockType.CUSTOMER,
                uuid: keyValuePairs['uuid'] as string,
                abbreviation: keyValuePairs['abbreviation'] as string,
                name: keyValuePairs['name'] as string,
            };
        case NmsProductBlockType.PRODUCT:
            return {
                type: NmsProductBlockType.PRODUCT,
                id: keyValuePairs['id'] as string,
                description: keyValuePairs['description'] as string,
                name: keyValuePairs['name'] as string,
                status: keyValuePairs['status'] as ProductLifecycleStatus,
                tag: keyValuePairs['tag'] as string,
            };
        case NmsProductBlockType.LRSS:
            return {
                type: NmsProductBlockType.LRSS,
                ...keyValuePairs,
            };
        case NmsProductBlockType.AGGREGATED_SERVICE_PORT:
            return {
                type: NmsProductBlockType.AGGREGATED_SERVICE_PORT,
                portMode: keyValuePairs['portMode'] as string,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
            };
        case NmsProductBlockType.MSC:
            return {
                type: NmsProductBlockType.MSC,
                portMode: keyValuePairs['portMode'] as string,
                portSubscriptionId: keyValuePairs[
                    'portSubscriptionId'
                ] as string,
                serviceTag: keyValuePairs['serviceTag'] as string,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
            };
        case NmsProductBlockType.VC:
            return {
                type: NmsProductBlockType.VC,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
            };
        case NmsProductBlockType.ESI:
            return {
                type: NmsProductBlockType.ESI,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
                name: keyValuePairs['name'] as string,
            };
        case NmsProductBlockType.SAP:
            return {
                type: NmsProductBlockType.SAP,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
                portSubscriptionId: keyValuePairs[
                    'portSubscriptionId'
                ] as string,
                vlanrange: keyValuePairs['vlanrange'] as string,
            };
        case NmsProductBlockType.PORT:
            return {
                type: NmsProductBlockType.PORT,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
                portMode: keyValuePairs['portMode'] as string,
                imsCircuitId: keyValuePairs['imsCircuitId'] as string,
            };
        case NmsProductBlockType.IRB:
            return {
                type: NmsProductBlockType.IRB,
                imsCircuitId: keyValuePairs['imsCircuitId'] as number,
                label: keyValuePairs['label'] as string,
                name: keyValuePairs['name'] as string,
                nsoServiceId: keyValuePairs['nsoServiceId'] as string,
                ownerSubscriptionId: keyValuePairs[
                    'ownerSubscriptionId'
                ] as string,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
            };
        case NmsProductBlockType.IMS:
            return {
                type: NmsProductBlockType.IMS,
                id: keyValuePairs['id'] as string,
                connectorType: keyValuePairs['connectorType'] as string,
                ifaceType: keyValuePairs['ifaceType'] as string,
                fiberType: keyValuePairs['fiberType'] as string,
                lineName: keyValuePairs['lineName'] as string,
                patchposition: keyValuePairs['patchposition'] as string,
                port: keyValuePairs['port'] as string,
                status: keyValuePairs['status'] as string,
            };
        case NmsProductBlockType.NODE:
            return {
                type: NmsProductBlockType.NODE,
                id: keyValuePairs['id'] as string,
                name: keyValuePairs['name'] as string,
            };
        case NmsProductBlockType.IPAM:
            return {
                type: NmsProductBlockType.IPAM,
                ipamId: keyValuePairs['ipamId'] as string,
                parent: keyValuePairs['parent'] as number,
                parentLabel: keyValuePairs['parentLabel'] as string,
                prefix: keyValuePairs['prefix'] as string,
                state: keyValuePairs['state'] as number,
                stateLabel: keyValuePairs['stateLabel'] as string,
                version: keyValuePairs['version'] as number,
                vrf: keyValuePairs['vrf'] as number,
                vrfLabel: keyValuePairs['vrfLabel'] as string,
            };
        case NmsProductBlockType.IP_PREFIX:
            return {
                type: NmsProductBlockType.IP_PREFIX,
                name: keyValuePairs['name'] as string,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                ownerSubscriptionId: keyValuePairs[
                    'ownerSubscriptionId'
                ] as string,
                label: keyValuePairs['label'] as string,
                customerAggregate: keyValuePairs[
                    'customerAggregate'
                ] as boolean,
                toInternet: keyValuePairs['toInternet'] as boolean,
                planned: keyValuePairs['planned'] as boolean,
                ipamPrefixId: keyValuePairs['ipamPrefixId'] as number,
                parentPrefix: keyValuePairs['parentPrefix'] as string,
                extraInformation: keyValuePairs['extraInformation'] as string,
                writeToRipeDb: keyValuePairs['writeToRipeDb'] as boolean,
                ddosAutoMitigation: keyValuePairs[
                    'ddosAutoMitigation'
                ] as boolean,
                title: keyValuePairs['title'] as string,
                prefix: keyValuePairs['prefix'] as string,
                state: keyValuePairs['state'] as number,
                stateLabel: keyValuePairs['stateLabel'] as string,
                version: keyValuePairs['version'] as number,
                vrf: keyValuePairs['vrf'] as number,
                vrfLabel: keyValuePairs['vrfLabel'] as string,
            };
        case NmsProductBlockType.SAPSS:
            return {
                type: NmsProductBlockType.SAPSS,
                name: keyValuePairs['name'] as string,
                subscriptionInstanceId: keyValuePairs[
                    'subscription_instance_id'
                ] as string,
                ownerSubscriptionId: keyValuePairs[
                    'owner_subscription_id'
                ] as string,
                label: keyValuePairs['label'] as string,
                customerIpv4Mtu: keyValuePairs['customer_ipv4_mtu'] as number,
                customerIpv6Mtu: keyValuePairs['customer_ipv6_mtu'] as number,
                bfd: keyValuePairs['bfd'] as boolean,
                bfdMinimumInterval: keyValuePairs['bfd_minimum_interval'] as
                    | string
                    | null,
                bfdMultiplier: keyValuePairs['bfd_multiplier'] as string | null,
                bgpSessionPriority: keyValuePairs[
                    'bgp_session_priority'
                ] as string,
                bgpHashAlgorithm: keyValuePairs['bgp_hash_algorithm'] as string,
                bgpExportPolicy: keyValuePairs['bgp_export_policy'] as string,
                bgpPassword: keyValuePairs['bgp_password'] as string,
                ptpIpv4IpamId: keyValuePairs['ptp_ipv4_ipam_id'] as number,
                ptpIpv6IpamId: keyValuePairs['ptp_ipv6_ipam_id'] as number,
                enableRouting: keyValuePairs['enable_routing'] as boolean,
                gracefulRestart: keyValuePairs['graceful_restart'] as boolean,
                title: keyValuePairs['title'] as string,
            };
        default:
            return {
                type: NmsProductBlockType.UNKNOWN,
                ...keyValuePairs,
            };
    }
};

/*
 * The function converts an array of objects to one productBLock with all productBlocks inside it.
 */
export const mapFlatProductBlocksToNestedProductBlock = (
    flatProductBlocks: FlatProductBlock[],
    currentBlock: FlatProductBlock | null = null,
): NmsNestedProductBlock => {
    const block =
        currentBlock ||
        flatProductBlocks.find((productBlock) => productBlock.parent === null);

    if (!block) {
        throw new Error('No root product block found');
    }

    const subProductBlocks = flatProductBlocks.filter(
        (productBlock) => productBlock.parent === block.id,
    );

    return {
        id: block.id,
        parent: block.parent,
        tags: block.tags,
        type: getProductBlockType(block.tags),
        productBlockInstanceValues: getProductBlockInstanceValues(block),
        productBlocks: subProductBlocks.map((subBlock) =>
            mapFlatProductBlocksToNestedProductBlock(
                flatProductBlocks,
                subBlock,
            ),
        ),
    };
};
