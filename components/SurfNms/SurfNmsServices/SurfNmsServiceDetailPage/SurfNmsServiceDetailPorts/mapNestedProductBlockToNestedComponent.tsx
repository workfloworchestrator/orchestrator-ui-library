import { NmsPortDetail } from './SurfNmsPortDetailComponents/SurfNmsPortDetailTabs';
import { NmsNestedPortComponentType, NmsProductBlockType } from './types';
import type { NmsNestedPortComponent, NmsNestedProductBlock } from './types';
import {
    getNestedProductBlockByAbsoluteTypePath,
    getNestedProductBlocksByType,
} from './utils';

export type NotePad = {
    vlanRange?: string;
    customerAbbreviation?: string;
    portSubscriptionId?: string;
    portMode?: string;
    title?: string;
    porCardCreated?: boolean;
};

export const getPortDetail = (
    portDetailBlock: NmsNestedProductBlock | undefined,
    notePad?: NotePad,
): NmsPortDetail | undefined => {
    const imsBlock = portDetailBlock
        ? getNestedProductBlockByAbsoluteTypePath(portDetailBlock, [
              NmsProductBlockType.IMS,
          ])
        : undefined;

    const imsData =
        imsBlock &&
        imsBlock.productBlockInstanceValues.type === NmsProductBlockType.IMS
            ? imsBlock.productBlockInstanceValues
            : undefined;

    const nodeBlock = portDetailBlock
        ? getNestedProductBlockByAbsoluteTypePath(portDetailBlock, [
              NmsProductBlockType.IMS,
              NmsProductBlockType.NODE,
          ])
        : undefined;

    const nodeData =
        nodeBlock &&
        nodeBlock.productBlockInstanceValues.type === NmsProductBlockType.NODE
            ? nodeBlock.productBlockInstanceValues
            : undefined;

    return {
        id: imsData?.id ? parseInt(imsData.id, 10) : 0,
        node: nodeData?.name || '',
        interface: imsData?.ifaceType || '',
        physicalPort: imsData?.port || '',
        connector: imsData?.connectorType,
        fiberType: imsData?.fiberType,
        patch: imsData?.patchposition,
        portSubscriptionId: notePad?.portSubscriptionId || '',
    };
};

export const getPortDetails = (
    nmsNestedProductBlock: NmsNestedProductBlock | undefined,
    notePad?: NotePad,
): NmsPortDetail[] => {
    const portDetailBlocks = nmsNestedProductBlock
        ? getNestedProductBlocksByType(
              nmsNestedProductBlock,
              NmsProductBlockType.PORT,
          )
        : undefined;

    return portDetailBlocks
        ? portDetailBlocks
              .map((portDetailBlock) => {
                  return getPortDetail(portDetailBlock, notePad);
              })
              .filter((portDetail) => portDetail !== undefined)
        : [];
};

const getProductInfo = (nmsNestedProductBlock?: NmsNestedProductBlock) => {
    const topLevelProductInfo = nmsNestedProductBlock?.productBlocks.find(
        (productBlock) =>
            productBlock.productBlockInstanceValues.type ===
            NmsProductBlockType.PRODUCT,
    );

    return topLevelProductInfo?.productBlockInstanceValues.type ===
        NmsProductBlockType.PRODUCT
        ? topLevelProductInfo?.productBlockInstanceValues
        : undefined;
};

export const getLightPathPortComponents = (
    nmsNestedProductBlock: NmsNestedProductBlock,
    notePad: NotePad = {},
): NmsNestedPortComponent | undefined => {
    if (!nmsNestedProductBlock) {
        return undefined;
    }

    const addNestedComponents = () => {
        return nmsNestedProductBlock.productBlocks
            .map((childBlock) =>
                getLightPathPortComponents(childBlock, { ...notePad }),
            )
            .filter((component) => component !== undefined);
    };

    // This may or may not be her
    const getCustomerAbbreviationFromSap = () => {
        const customerBlock = getNestedProductBlockByAbsoluteTypePath(
            nmsNestedProductBlock,
            [NmsProductBlockType.SUBSCRIPTION, NmsProductBlockType.CUSTOMER],
        );

        return customerBlock &&
            customerBlock.productBlockInstanceValues.type ===
                NmsProductBlockType.CUSTOMER
            ? customerBlock.productBlockInstanceValues.abbreviation
            : undefined;
    };

    const getSubscriptionIdFromSubscriptionBlock = () => {
        const subscriptionBlock = getNestedProductBlockByAbsoluteTypePath(
            nmsNestedProductBlock,
            [NmsProductBlockType.SUBSCRIPTION],
        );

        return subscriptionBlock &&
            subscriptionBlock.productBlockInstanceValues.type ===
                NmsProductBlockType.SUBSCRIPTION
            ? subscriptionBlock.productBlockInstanceValues.subscriptionId
            : undefined;
    };

    switch (nmsNestedProductBlock.productBlockInstanceValues.type) {
        case NmsProductBlockType.VC:
            return {
                type: NmsNestedPortComponentType.CONTAINER,
                componentProps: {
                    type: NmsNestedPortComponentType.CONTAINER,
                    title:
                        nmsNestedProductBlock.productBlockInstanceValues
                            .title || 'VC',
                },
                nestedComponents: addNestedComponents(),
            };

        case NmsProductBlockType.ESI:
            return {
                type: NmsNestedPortComponentType.CONTAINER,
                componentProps: {
                    type: NmsNestedPortComponentType.CONTAINER,
                    title:
                        nmsNestedProductBlock.productBlockInstanceValues
                            .title || 'ESI',
                },
                nestedComponents: addNestedComponents(),
            };

        case NmsProductBlockType.MSC:
            notePad.customerAbbreviation = getCustomerAbbreviationFromSap();
            notePad.portSubscriptionId =
                getSubscriptionIdFromSubscriptionBlock();

            return {
                type: NmsNestedPortComponentType.CONTAINER,
                componentProps: {
                    type: NmsNestedPortComponentType.CONTAINER,
                    title: nmsNestedProductBlock.productBlockInstanceValues
                        .title,
                },
                nestedComponents: addNestedComponents(),
            };

        case NmsProductBlockType.SAP: {
            notePad.vlanRange =
                nmsNestedProductBlock.productBlockInstanceValues.vlanrange;
            notePad.portSubscriptionId =
                nmsNestedProductBlock.productBlockInstanceValues.portSubscriptionId;

            notePad.customerAbbreviation = getCustomerAbbreviationFromSap();

            break;
        }

        case NmsProductBlockType.AGGREGATED_SERVICE_PORT: {
            notePad.porCardCreated = true;

            return {
                type: NmsNestedPortComponentType.PORT_CARD,
                componentProps: {
                    type: NmsNestedPortComponentType.PORT_CARD,
                    portSubscriptionId: notePad.portSubscriptionId || '',
                    title: nmsNestedProductBlock.productBlockInstanceValues
                        .title,
                    vlanRange: notePad.vlanRange || '',
                    abbreviation: notePad.customerAbbreviation || '',
                    portMode:
                        nmsNestedProductBlock.productBlockInstanceValues
                            .portMode,
                    ports: getPortDetails(nmsNestedProductBlock, notePad),
                },
                nestedComponents: addNestedComponents(),
            };
        }

        case NmsProductBlockType.PORT: {
            // We build a PORT_CARD for the service port
            // if there is no parent AGGREGATED_SERVICE_PORT
            if (!notePad.porCardCreated) {
                const portDetail = getPortDetail(
                    nmsNestedProductBlock,
                    notePad,
                );
                return {
                    type: NmsNestedPortComponentType.PORT_CARD,
                    componentProps: {
                        type: NmsNestedPortComponentType.PORT_CARD,
                        portSubscriptionId: notePad.portSubscriptionId || '',
                        title: nmsNestedProductBlock.productBlockInstanceValues
                            .title,
                        vlanRange: notePad.vlanRange || '',
                        abbreviation: notePad.customerAbbreviation || '',
                        portMode:
                            nmsNestedProductBlock.productBlockInstanceValues
                                .portMode,
                        ports: portDetail ? [portDetail] : [],
                    },
                    nestedComponents: addNestedComponents(),
                };
            }
            break;
        }
    }

    return {
        type: NmsNestedPortComponentType.SKIP,
        componentProps: {
            type: NmsNestedPortComponentType.SKIP,
        },
        nestedComponents: addNestedComponents(),
    };
};

const getL2VPNPortComponents = (
    nmsNestedProductBlock: NmsNestedProductBlock,
    notePad: NotePad = {},
): NmsNestedPortComponent | undefined => {
    return getLightPathPortComponents(nmsNestedProductBlock, notePad);
};

export const mapNestedProductBlockToNestedComponent = (
    nmsNestedProductBlock?: NmsNestedProductBlock,
): NmsNestedPortComponent | undefined => {
    if (!nmsNestedProductBlock) {
        return undefined;
    }
    const productInfo = getProductInfo(nmsNestedProductBlock);

    if (
        productInfo &&
        (productInfo.tag === 'LR' ||
            productInfo.tag === 'LP' ||
            productInfo.tag === 'NSILP')
    ) {
        return getLightPathPortComponents(nmsNestedProductBlock);
    } else if (productInfo && productInfo.tag === 'L2VPN') {
        // L2VPN handling can be added here in the future
        return getL2VPNPortComponents(nmsNestedProductBlock);
    }

    return undefined;
};
