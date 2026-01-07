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
        case NmsProductBlockType.SAPSS:
            return {
                type: NmsProductBlockType.SAPSS,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                asn: keyValuePairs['asn'] as number,
            };
        case NmsProductBlockType.SAP_PB:
            return {
                type: NmsProductBlockType.SAP_PB,
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                title: keyValuePairs['title'] as string,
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
                subscriptionInstanceId: keyValuePairs[
                    'subscriptionInstanceId'
                ] as string,
                portSubscriptionIds: keyValuePairs[
                    'portSubscriptionIds'
                ] as string,
                title: keyValuePairs['title'] as string,
                portMode: keyValuePairs['portMode'] as string,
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
