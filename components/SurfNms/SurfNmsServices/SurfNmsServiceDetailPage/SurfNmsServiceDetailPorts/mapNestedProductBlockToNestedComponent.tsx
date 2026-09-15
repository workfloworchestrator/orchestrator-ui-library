import { NmsPortDetailType, PortMode } from '@/types';

import { NmsNestedPortComponentType, NmsProductBlockType } from './types';
import type {
    NmsIpConfigDetail,
    NmsIpPrefixesDetail,
    NmsIrbPortDetail,
    NmsNestedPortComponent,
    NmsNestedProductBlock,
    NmsPhysicalPortDetail,
    NmsPortDetail,
    NmsPtpSubnetDetail,
    NmsServicePortDetail,
} from './types';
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
    ipConfig?: NmsIpConfigDetail;
    ipPrefixes?: NmsIpPrefixesDetail;
};

export const getServicePortDetail = (
    portDetailBlock: NmsNestedProductBlock | undefined,
    notePad?: NotePad,
): NmsServicePortDetail | undefined => {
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
        type: NmsPortDetailType.SERVICE_PORT,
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

export const getIrbDetail = (
    portDetailBlock: NmsNestedProductBlock | undefined,
): NmsIrbPortDetail | undefined => {
    const irbDetails =
        portDetailBlock?.type === NmsProductBlockType.IRB &&
        portDetailBlock?.productBlockInstanceValues.type ===
            NmsProductBlockType.IRB
            ? portDetailBlock.productBlockInstanceValues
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

    return (
        irbDetails && {
            type: NmsPortDetailType.IRB_PORT,
            id: irbDetails.imsCircuitId,
            node: nodeData?.name || '',
            physicalPort: 'IRB',
            portSubscriptionId: irbDetails.subscriptionInstanceId,
        }
    );
};

export const getPortDetails = (
    nmsNestedProductBlock: NmsNestedProductBlock | undefined,
    notePad?: NotePad,
): NmsServicePortDetail[] => {
    const portDetailBlocks = nmsNestedProductBlock
        ? getNestedProductBlocksByType(
              nmsNestedProductBlock,
              NmsProductBlockType.PORT,
          )
        : undefined;

    return portDetailBlocks
        ? portDetailBlocks
              .map((portDetailBlock) => {
                  return getServicePortDetail(portDetailBlock, notePad);
              })
              .filter((portDetail) => portDetail !== undefined)
        : [];
};

const getPtpSubnetDetail = (
    sapssBlock: NmsNestedProductBlock,
    ipamId: number,
): NmsPtpSubnetDetail | undefined => {
    const ipamValues = sapssBlock.productBlocks
        .map((productBlock) => productBlock.productBlockInstanceValues)
        .find(
            (values) =>
                values.type === NmsProductBlockType.IPAM &&
                values.ipamId === String(ipamId),
        );

    return ipamValues && ipamValues.type === NmsProductBlockType.IPAM
        ? {
              ipamId: ipamValues.ipamId,
              prefix: ipamValues.prefix,
              vrfLabel: ipamValues.vrfLabel,
              stateLabel: ipamValues.stateLabel,
          }
        : undefined;
};

/*
 * Builds the IP_CONFIG detail from a SAPSS block. The point-to-point subnets
 * are looked up in the IPAM children of the SAPSS block by the ipam ids the
 * SAPSS block refers to.
 */
export const getIpConfigDetail = (
    sapssBlock: NmsNestedProductBlock,
): NmsIpConfigDetail | undefined => {
    const sapssValues =
        sapssBlock.productBlockInstanceValues.type === NmsProductBlockType.SAPSS
            ? sapssBlock.productBlockInstanceValues
            : undefined;

    if (!sapssValues) {
        return undefined;
    }

    return {
        type: NmsPortDetailType.IP_CONFIG,
        bfd: sapssValues.bfd,
        bfdMinimumInterval: sapssValues.bfdMinimumInterval,
        bfdMultiplier: sapssValues.bfdMultiplier,
        bgpExportPolicy: sapssValues.bgpExportPolicy,
        bgpHashAlgorithm: sapssValues.bgpHashAlgorithm,
        bgpSessionPriority: sapssValues.bgpSessionPriority,
        customerIpv4Mtu: sapssValues.customerIpv4Mtu,
        customerIpv6Mtu: sapssValues.customerIpv6Mtu,
        enableRouting: sapssValues.enableRouting,
        gracefulRestart: sapssValues.gracefulRestart,
        ptpIpv4Subnet: getPtpSubnetDetail(
            sapssBlock,
            sapssValues.ptpIpv4IpamId,
        ),
        ptpIpv6Subnet: getPtpSubnetDetail(
            sapssBlock,
            sapssValues.ptpIpv6IpamId,
        ),
    };
};

/*
 * Builds the IP_PREFIXES detail from the IP_PREFIX children of a SAPSS block.
 * Returns undefined when the block has no prefixes so no empty tab is shown.
 */
export const getIpPrefixesDetail = (
    sapssBlock: NmsNestedProductBlock,
): NmsIpPrefixesDetail | undefined => {
    const prefixes = sapssBlock.productBlocks.flatMap((productBlock) => {
        const values = productBlock.productBlockInstanceValues;
        return values.type === NmsProductBlockType.IP_PREFIX
            ? [
                  {
                      prefix: values.prefix,
                      title: values.title,
                      subscriptionId: values.ownerSubscriptionId,
                      stateLabel: values.stateLabel,
                      vrfLabel: values.vrfLabel,
                      customerAggregate: values.customerAggregate,
                      toInternet: values.toInternet,
                      ddosAutoMitigation: values.ddosAutoMitigation,
                  },
              ]
            : [];
    });

    return prefixes.length > 0
        ? { type: NmsPortDetailType.IP_PREFIXES, prefixes }
        : undefined;
};

/*
 * The ports shown on a port card: the physical ports first, followed by the
 * IP config and IP prefixes collected from the SAPSS block above the card.
 */
const getPortCardPorts = (
    physicalPorts: NmsPhysicalPortDetail[],
    notePad: NotePad,
): NmsPortDetail[] => [
    ...physicalPorts,
    ...(notePad.ipConfig ? [notePad.ipConfig] : []),
    ...(notePad.ipPrefixes ? [notePad.ipPrefixes] : []),
];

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

export const getPortComponents = (
    nmsNestedProductBlock: NmsNestedProductBlock,
    notePad: NotePad = {},
): NmsNestedPortComponent | undefined => {
    if (!nmsNestedProductBlock) {
        return undefined;
    }

    const addNestedComponents = () => {
        return nmsNestedProductBlock.productBlocks
            .map((childBlock) => getPortComponents(childBlock, { ...notePad }))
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

        case NmsProductBlockType.SAPSS: {
            notePad.ipConfig = getIpConfigDetail(nmsNestedProductBlock);
            notePad.ipPrefixes = getIpPrefixesDetail(nmsNestedProductBlock);

            break;
        }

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
                    ports: getPortCardPorts(
                        getPortDetails(nmsNestedProductBlock, notePad),
                        notePad,
                    ),
                },
                nestedComponents: addNestedComponents(),
            };
        }

        case NmsProductBlockType.PORT: {
            // We build a PORT_CARD for the service port
            // if there is no parent AGGREGATED_SERVICE_PORT
            if (!notePad.porCardCreated) {
                const portDetail = getServicePortDetail(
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
                        ports: getPortCardPorts(
                            portDetail ? [portDetail] : [],
                            notePad,
                        ),
                    },
                    nestedComponents: addNestedComponents(),
                };
            }
            break;
        }

        case NmsProductBlockType.IRB: {
            // We build a PORT_CARD for the service port
            // if there is no parent AGGREGATED_SERVICE_PORT
            if (!notePad.porCardCreated) {
                const portDetail = getIrbDetail(nmsNestedProductBlock);
                return {
                    type: NmsNestedPortComponentType.PORT_CARD,
                    componentProps: {
                        type: NmsNestedPortComponentType.PORT_CARD,
                        portSubscriptionId: notePad.portSubscriptionId || '',
                        title: nmsNestedProductBlock.productBlockInstanceValues
                            .title,
                        vlanRange: notePad.vlanRange || '',
                        abbreviation: notePad.customerAbbreviation || '',
                        portMode: PortMode.TAGGED, // IRB is always tagged
                        ports: getPortCardPorts(
                            portDetail ? [portDetail] : [],
                            notePad,
                        ),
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

export const mapNestedProductBlockToNestedComponent = (
    nmsNestedProductBlock?: NmsNestedProductBlock,
): NmsNestedPortComponent | undefined => {
    if (!nmsNestedProductBlock) {
        return undefined;
    }
    const productInfo = getProductInfo(nmsNestedProductBlock);

    if (productInfo) {
        return getPortComponents(nmsNestedProductBlock);
    }

    return undefined;
};
