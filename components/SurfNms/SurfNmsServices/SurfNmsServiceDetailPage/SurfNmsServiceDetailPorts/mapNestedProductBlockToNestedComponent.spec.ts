// getLightPathPortComponents.test.ts
import { NmsPortDetailType } from '@/types';

import {
    NotePad,
    getPortComponents,
} from './mapNestedProductBlockToNestedComponent';
import { NmsNestedPortComponent, NmsNestedPortComponentType } from './types';
import {
    NmsIpConfigDetail,
    NmsIpPrefixesDetail,
    NmsNestedProductBlock,
    NmsProductBlockInstanceValues,
    NmsProductBlockType,
} from './types';
import {
    getNestedProductBlockByAbsoluteTypePath,
    getNestedProductBlocksByType,
} from './utils';

jest.mock('./utils', () => ({
    getNestedProductBlockByAbsoluteTypePath: jest.fn(),
    getNestedProductBlocksByType: jest.fn(),
}));

export const createNestedProductBlock = (
    type: NmsProductBlockType = NmsProductBlockType.UNKNOWN,
    subProductBlocks: NmsNestedProductBlock[] = [],
    instanceValues: Partial<NmsProductBlockInstanceValues> = {},
): NmsNestedProductBlock => {
    return {
        id: 'dummyId',
        parent: 'dummyParent',
        tags: [],
        type,
        productBlocks: subProductBlocks,
        productBlockInstanceValues: {
            type: NmsProductBlockType.UNKNOWN,
            ...instanceValues,
        } as NmsProductBlockInstanceValues,
    };
};

describe('getLightPathPortComponents', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const unknownComponentBlock: NmsNestedPortComponent = {
        type: NmsNestedPortComponentType.SKIP,
        componentProps: {
            type: NmsNestedPortComponentType.SKIP,
        },
        nestedComponents: [],
    };

    // ----------------------------------------------------------
    // Uknown block -> SKIP component
    // ----------------------------------------------------------
    it('returns undefined when root block is missing', () => {
        const nestedProductBlock = createNestedProductBlock();
        expect(getPortComponents(nestedProductBlock, {})).toEqual(
            unknownComponentBlock,
        );
    });

    // ----------------------------------------------------------
    // VC block → CONTAINER
    // ----------------------------------------------------------
    it('handles VC block, it defaults to VC if title is missing', () => {
        const vcComponentBlock: NmsNestedPortComponent = {
            type: NmsNestedPortComponentType.CONTAINER,
            componentProps: {
                type: NmsNestedPortComponentType.CONTAINER,
                title: 'VC-TITLE',
            },
            nestedComponents: [],
        };

        const nestedProductBlock = createNestedProductBlock(
            NmsProductBlockType.VC,
            [],
            {
                title: 'VC-TITLE',
                type: NmsProductBlockType.VC,
            },
        );

        expect(getPortComponents(nestedProductBlock, {})).toEqual(
            vcComponentBlock,
        );

        const vcComponentBlock2: NmsNestedPortComponent = {
            type: NmsNestedPortComponentType.CONTAINER,
            componentProps: {
                type: NmsNestedPortComponentType.CONTAINER,
                title: 'VC',
            },
            nestedComponents: [],
        };

        const nestedProductBlock2 = createNestedProductBlock(
            NmsProductBlockType.VC,
            [],
            {
                title: '',
                type: NmsProductBlockType.VC,
            },
        );

        expect(getPortComponents(nestedProductBlock2, {})).toEqual(
            vcComponentBlock2,
        );
    });

    // ----------------------------------------------------------
    // ESI block → CONTAINER
    // ----------------------------------------------------------
    it('handles ESI block', () => {
        const esiComponentBlock: NmsNestedPortComponent = {
            type: NmsNestedPortComponentType.CONTAINER,
            componentProps: {
                type: NmsNestedPortComponentType.CONTAINER,
                title: 'ESI-TITLE',
            },
            nestedComponents: [],
        };

        const nestedProductBlock = createNestedProductBlock(
            NmsProductBlockType.ESI,
            [],
            {
                title: 'ESI-TITLE',
                type: NmsProductBlockType.ESI,
            },
        );

        expect(getPortComponents(nestedProductBlock, {})).toEqual(
            esiComponentBlock,
        );

        // Defaults to VC if title is missing
        const esiComponentBlock2: NmsNestedPortComponent = {
            type: NmsNestedPortComponentType.CONTAINER,
            componentProps: {
                type: NmsNestedPortComponentType.CONTAINER,
                title: 'ESI',
            },
            nestedComponents: [],
        };

        const nestedProductBlock2 = createNestedProductBlock(
            NmsProductBlockType.ESI,
            [],
            {
                title: '',
                type: NmsProductBlockType.ESI,
            },
        );

        expect(getPortComponents(nestedProductBlock2, {})).toEqual(
            esiComponentBlock2,
        );
    });

    // ----------------------------------------------------------
    // MSC block → updates notepad + returns container
    // ----------------------------------------------------------
    it('handles MSC block and pulls customer + subscription ID', () => {
        const mscBlock = createNestedProductBlock(NmsProductBlockType.MSC, [], {
            type: NmsProductBlockType.MSC,
        });

        // Mock customer block
        (
            getNestedProductBlockByAbsoluteTypePath as jest.Mock
        ).mockImplementation((_, path) => {
            if (path.includes(NmsProductBlockType.CUSTOMER)) {
                return createNestedProductBlock(
                    NmsProductBlockType.CUSTOMER,
                    [],
                    {
                        type: NmsProductBlockType.CUSTOMER,
                        abbreviation: 'ABC',
                    },
                );
            }
            if (
                path.length === 1 &&
                path[0] === NmsProductBlockType.SUBSCRIPTION
            ) {
                return createNestedProductBlock(
                    NmsProductBlockType.SUBSCRIPTION,
                    [],
                    {
                        type: NmsProductBlockType.SUBSCRIPTION,
                        subscriptionId: 'SUB123',
                    },
                );
            }
        });

        const notePad: NotePad = {};

        const result = getPortComponents(mscBlock, notePad);

        expect(result?.type).toBe(NmsNestedPortComponentType.CONTAINER);
        expect(notePad.customerAbbreviation).toBe('ABC');
        expect(notePad.portSubscriptionId).toBe('SUB123');
    });

    // ----------------------------------------------------------
    // SAP block → updates notepad but returns SKIP unless nested logic produces something else
    // ----------------------------------------------------------
    it('handles SAP block and fills vlan + subscription info', () => {
        const sapBlock = createNestedProductBlock(NmsProductBlockType.SAP, [], {
            vlanrange: '100-200',
            portSubscriptionId: 'SAPPORT1',
            type: NmsProductBlockType.SAP,
        });

        // no children → returns SKIP
        const notePad: NotePad = {};

        const result = getPortComponents(sapBlock, notePad);

        expect(result?.type).toBe(NmsNestedPortComponentType.SKIP);
        expect(notePad.vlanRange).toBe('100-200');
        expect(notePad.portSubscriptionId).toBe('SAPPORT1');
    });

    // ----------------------------------------------------------
    // AGGREGATED_SERVICE_PORT → PORT_CARD
    // ----------------------------------------------------------
    it('handles AGGREGATED_SERVICE_PORT and builds PORT_CARD', () => {
        const aggspBlock = createNestedProductBlock(
            NmsProductBlockType.AGGREGATED_SERVICE_PORT,
            [],
            {
                type: NmsProductBlockType.AGGREGATED_SERVICE_PORT,
                title: 'ASP-TITLE',
                portMode: 'ACCESS',
            },
        );

        // Mock port details
        (getNestedProductBlocksByType as jest.Mock).mockImplementation(
            (_, path) => {
                if (path.includes(NmsProductBlockType.PORT)) {
                    return [
                        createNestedProductBlock(NmsProductBlockType.PORT, [], {
                            type: NmsProductBlockType.PORT,
                        }),
                        createNestedProductBlock(NmsProductBlockType.PORT, [], {
                            type: NmsProductBlockType.PORT,
                        }),
                    ];
                }
            },
        );
        (
            getNestedProductBlockByAbsoluteTypePath as jest.Mock
        ).mockImplementation((_, path) => {
            if (path.includes(NmsProductBlockType.NODE)) {
                return createNestedProductBlock(NmsProductBlockType.NODE, [], {
                    type: NmsProductBlockType.NODE,
                    name: 'NODE-1',
                });
            }
            if (path.includes(NmsProductBlockType.IMS)) {
                return createNestedProductBlock(NmsProductBlockType.IMS, [], {
                    type: NmsProductBlockType.IMS,
                    id: '1',
                    ifaceType: 'IMS-IFACETYPE',
                    port: 'IMS-PORT',
                    connectorType: 'IMS-CONNECTORTYPE',
                    fiberType: 'IMS-FIBERTYPE',
                    patchposition: 'IMS-PATCHPOSITION',
                });
            }
        });
        const expectedComponentBlock: NmsNestedPortComponent = {
            type: NmsNestedPortComponentType.PORT_CARD,
            componentProps: {
                type: NmsNestedPortComponentType.PORT_CARD,
                portSubscriptionId: 'PORTSUB1',
                title: 'ASP-TITLE',
                vlanRange: 'VLANRANGE',
                abbreviation: 'CUSTOMERABBR',
                portMode: 'ACCESS',
                ports: [
                    {
                        type: NmsPortDetailType.SERVICE_PORT,
                        id: 1,
                        node: 'NODE-1',
                        interface: 'IMS-IFACETYPE',
                        physicalPort: 'IMS-PORT',
                        connector: 'IMS-CONNECTORTYPE',
                        fiberType: 'IMS-FIBERTYPE',
                        patch: 'IMS-PATCHPOSITION',
                        portSubscriptionId: 'PORTSUB1',
                    },
                    {
                        type: NmsPortDetailType.SERVICE_PORT,
                        id: 1,
                        node: 'NODE-1',
                        interface: 'IMS-IFACETYPE',
                        physicalPort: 'IMS-PORT',
                        connector: 'IMS-CONNECTORTYPE',
                        fiberType: 'IMS-FIBERTYPE',
                        patch: 'IMS-PATCHPOSITION',
                        portSubscriptionId: 'PORTSUB1',
                    },
                ],
            },
            nestedComponents: [],
        };

        const notePad: NotePad = {
            portSubscriptionId: 'PORTSUB1',
            vlanRange: 'VLANRANGE',
            customerAbbreviation: 'CUSTOMERABBR',
        };
        const result = getPortComponents(aggspBlock, notePad);
        expect(notePad.porCardCreated).toBe(true);
        expect(result).toEqual(expectedComponentBlock);
    });

    // ----------------------------------------------------------
    // PORT block without parent AGGREGATED_SERVICE_PORT → PORT_CARD
    // ----------------------------------------------------------
    it('PORT block builds a PORT_CARD when porCardCreated=false', () => {
        const portBlock = createNestedProductBlock(
            NmsProductBlockType.PORT,
            [],
            {
                type: NmsProductBlockType.PORT,
                title: 'PORT-TITLE',
                portMode: 'PORT-MODE',
            },
        );

        (
            getNestedProductBlockByAbsoluteTypePath as jest.Mock
        ).mockImplementation((_, path) => {
            if (path.includes(NmsProductBlockType.NODE)) {
                return {
                    productBlockInstanceValues: {
                        type: NmsProductBlockType.NODE,
                        name: 'NODE-A',
                    },
                };
            }
            if (path.includes(NmsProductBlockType.IMS)) {
                return {
                    productBlockInstanceValues: {
                        type: NmsProductBlockType.IMS,
                        id: '1',
                        ifaceType: 'IMS-IFACETYPE',
                        port: 'IMS-PORT',
                        connectorType: 'IMS-CONNECTORTYPE',
                        fiberType: 'IMS-FIBERTYPE',
                        patchposition: 'IMS-PATCHPOSITION',
                    },
                };
            }
        });

        const expectedComponentBlock: NmsNestedPortComponent = {
            type: NmsNestedPortComponentType.PORT_CARD,
            componentProps: {
                type: NmsNestedPortComponentType.PORT_CARD,
                portSubscriptionId: 'PORTCARDSUB1',
                title: 'PORT-TITLE',
                vlanRange: 'VLANRANGE',
                abbreviation: 'CUSTOMERABBR',
                portMode: 'PORT-MODE',
                ports: [
                    {
                        type: NmsPortDetailType.SERVICE_PORT,
                        id: 1,
                        node: 'NODE-A',
                        interface: 'IMS-IFACETYPE',
                        physicalPort: 'IMS-PORT',
                        connector: 'IMS-CONNECTORTYPE',
                        fiberType: 'IMS-FIBERTYPE',
                        patch: 'IMS-PATCHPOSITION',
                        portSubscriptionId: 'PORTCARDSUB1',
                    },
                ],
            },
            nestedComponents: [],
        };

        const notePad: NotePad = {
            portSubscriptionId: 'PORTCARDSUB1',
            porCardCreated: false,
            vlanRange: 'VLANRANGE',
            customerAbbreviation: 'CUSTOMERABBR',
        };
        const result = getPortComponents(portBlock, notePad);
        expect(result).toEqual(expectedComponentBlock);
    });

    // ----------------------------------------------------------
    // PORT block with porCardCreated=true → SKIP
    // ----------------------------------------------------------
    it('PORT block returns SKIP when porCardCreated=true', () => {
        const portBlock = createNestedProductBlock(
            NmsProductBlockType.PORT,
            [],
            {
                type: NmsProductBlockType.PORT,
                title: 'PORT-TITLE',
                portMode: 'PORT-MODE',
            },
        );

        const result = getPortComponents(portBlock, {
            porCardCreated: true,
        });

        expect(result?.type).toBe(NmsNestedPortComponentType.SKIP);
    });

    // ----------------------------------------------------------
    // portCardCreated set by an AGGREGATED_SERVICE_PORT in one ESI
    // branch must NOT suppress a plain PORT in a sibling ESI branch.
    // ----------------------------------------------------------
    it('does not leak portCardCreated across sibling ESI branches', () => {
        (getNestedProductBlocksByType as jest.Mock).mockReturnValue([
            createNestedProductBlock(NmsProductBlockType.PORT, [], {
                type: NmsProductBlockType.PORT,
            }),
        ]);
        (
            getNestedProductBlockByAbsoluteTypePath as jest.Mock
        ).mockImplementation((_, path) => {
            if (path.includes(NmsProductBlockType.NODE)) {
                return createNestedProductBlock(NmsProductBlockType.NODE, [], {
                    type: NmsProductBlockType.NODE,
                    name: 'NODE-1',
                });
            }
            if (path.includes(NmsProductBlockType.IMS)) {
                return createNestedProductBlock(NmsProductBlockType.IMS, [], {
                    type: NmsProductBlockType.IMS,
                    id: '1',
                });
            }
            return undefined;
        });

        // ESI A contains an AGGREGATED_SERVICE_PORT (sets portCardCreated).
        const esiWithAggsp = createNestedProductBlock(
            NmsProductBlockType.ESI,
            [
                createNestedProductBlock(
                    NmsProductBlockType.AGGREGATED_SERVICE_PORT,
                    [],
                    {
                        type: NmsProductBlockType.AGGREGATED_SERVICE_PORT,
                        title: 'AGGSP-TITLE',
                        portMode: 'tagged',
                    },
                ),
            ],
            { type: NmsProductBlockType.ESI, title: 'ESI-AGGSP' },
        );

        // ESI B (a later sibling) contains a plain PORT.
        const esiWithPort = createNestedProductBlock(
            NmsProductBlockType.ESI,
            [
                createNestedProductBlock(NmsProductBlockType.PORT, [], {
                    type: NmsProductBlockType.PORT,
                    title: 'PORT-TITLE',
                    portMode: 'tagged',
                }),
            ],
            { type: NmsProductBlockType.ESI, title: 'ESI-PORT' },
        );

        const vcBlock = createNestedProductBlock(
            NmsProductBlockType.VC,
            [esiWithAggsp, esiWithPort],
            { type: NmsProductBlockType.VC, title: 'VC-TITLE' },
        );

        const result = getPortComponents(vcBlock, {});

        const [aggspContainer, portContainer] = result?.nestedComponents ?? [];

        // The AGGSP branch still renders its PORT_CARD.
        expect(aggspContainer?.nestedComponents[0]?.type).toBe(
            NmsNestedPortComponentType.PORT_CARD,
        );
        // The sibling PORT branch must also render a PORT_CARD and not be
        // suppressed by the porCardCreated flag set in the AGGSP branch.
        expect(portContainer?.nestedComponents[0]?.type).toBe(
            NmsNestedPortComponentType.PORT_CARD,
        );
    });
    // ----------------------------------------------------------
    // SAPSS block → fills ipConfig + ipPrefixes on the notepad, returns SKIP
    // ----------------------------------------------------------
    const createSapssBlock = (children: NmsNestedProductBlock[]) =>
        createNestedProductBlock(NmsProductBlockType.SAPSS, children, {
            type: NmsProductBlockType.SAPSS,
            bfd: false,
            bfdMinimumInterval: null,
            bfdMultiplier: null,
            bgpExportPolicy: 'default',
            bgpHashAlgorithm: 'no',
            bgpSessionPriority: 'primary',
            customerIpv4Mtu: 1500,
            customerIpv6Mtu: 1500,
            enableRouting: true,
            gracefulRestart: false,
            ptpIpv4IpamId: 37,
            ptpIpv6IpamId: 38,
        });

    const ipamBlock = (ipamId: string, prefix: string) =>
        createNestedProductBlock(NmsProductBlockType.IPAM, [], {
            type: NmsProductBlockType.IPAM,
            ipamId,
            prefix,
            vrfLabel: 'INFRA VRF',
            stateLabel: 'Ready',
        });

    const ipPrefixBlock = (prefix: string, ownerSubscriptionId: string) =>
        createNestedProductBlock(NmsProductBlockType.IP_PREFIX, [], {
            type: NmsProductBlockType.IP_PREFIX,
            prefix,
            title: `LIR ${prefix}`,
            ownerSubscriptionId,
            stateLabel: 'Ready',
            vrfLabel: 'KLANT VRF',
            customerAggregate: false,
            toInternet: false,
            ddosAutoMitigation: true,
        });

    const expectedIpConfig: NmsIpConfigDetail = {
        type: NmsPortDetailType.IP_CONFIG,
        bfd: false,
        bfdMinimumInterval: null,
        bfdMultiplier: null,
        bgpExportPolicy: 'default',
        bgpHashAlgorithm: 'no',
        bgpSessionPriority: 'primary',
        customerIpv4Mtu: 1500,
        customerIpv6Mtu: 1500,
        enableRouting: true,
        gracefulRestart: false,
        ptpIpv4Subnet: {
            ipamId: '37',
            prefix: '10.1.32.8/31',
            vrfLabel: 'INFRA VRF',
            stateLabel: 'Ready',
        },
        ptpIpv6Subnet: {
            ipamId: '38',
            prefix: 'fd00:0:102:0:10:1:32:8/127',
            vrfLabel: 'INFRA VRF',
            stateLabel: 'Ready',
        },
    };

    const expectedIpPrefixes: NmsIpPrefixesDetail = {
        type: NmsPortDetailType.IP_PREFIXES,
        prefixes: [
            {
                prefix: '101.0.0.0/16',
                title: 'LIR 101.0.0.0/16',
                subscriptionId: 'LIRSUB1',
                stateLabel: 'Ready',
                vrfLabel: 'KLANT VRF',
                customerAggregate: false,
                toInternet: false,
                ddosAutoMitigation: true,
            },
            {
                prefix: '100.0.0.0/24',
                title: 'LIR 100.0.0.0/24',
                subscriptionId: 'LIRSUB2',
                stateLabel: 'Ready',
                vrfLabel: 'KLANT VRF',
                customerAggregate: false,
                toInternet: false,
                ddosAutoMitigation: true,
            },
        ],
    };

    it('handles SAPSS block and fills ipConfig + ipPrefixes', () => {
        const sapssBlock = createSapssBlock([
            ipamBlock('37', '10.1.32.8/31'),
            ipamBlock('38', 'fd00:0:102:0:10:1:32:8/127'),
            ipPrefixBlock('101.0.0.0/16', 'LIRSUB1'),
            ipPrefixBlock('100.0.0.0/24', 'LIRSUB2'),
        ]);

        const notePad: NotePad = {};
        const result = getPortComponents(sapssBlock, notePad);

        expect(result?.type).toBe(NmsNestedPortComponentType.SKIP);
        expect(notePad.ipConfig).toEqual(expectedIpConfig);
        expect(notePad.ipPrefixes).toEqual(expectedIpPrefixes);
    });

    it('omits PTP subnets and ipPrefixes when SAPSS has no IPAM or IP_PREFIX children', () => {
        const notePad: NotePad = {};
        getPortComponents(createSapssBlock([]), notePad);

        expect(notePad.ipConfig?.ptpIpv4Subnet).toBeUndefined();
        expect(notePad.ipConfig?.ptpIpv6Subnet).toBeUndefined();
        expect(notePad.ipPrefixes).toBeUndefined();
    });

    // ----------------------------------------------------------
    // PORT_CARD ports → physical ports first, then IP config and IP prefixes
    // ----------------------------------------------------------
    it('PORT card appends ipConfig and ipPrefixes from the notepad after the physical port', () => {
        const portBlock = createNestedProductBlock(
            NmsProductBlockType.PORT,
            [],
            {
                type: NmsProductBlockType.PORT,
                title: 'PORT-TITLE',
                portMode: 'tagged',
            },
        );

        (
            getNestedProductBlockByAbsoluteTypePath as jest.Mock
        ).mockImplementation((_, path) => {
            if (path.includes(NmsProductBlockType.NODE)) {
                return createNestedProductBlock(NmsProductBlockType.NODE, [], {
                    type: NmsProductBlockType.NODE,
                    name: 'NODE-A',
                });
            }
            if (path.includes(NmsProductBlockType.IMS)) {
                return createNestedProductBlock(NmsProductBlockType.IMS, [], {
                    type: NmsProductBlockType.IMS,
                    id: '1',
                    port: 'IMS-PORT',
                });
            }
        });

        const result = getPortComponents(portBlock, {
            portSubscriptionId: 'PORTCARDSUB1',
            ipConfig: expectedIpConfig,
            ipPrefixes: expectedIpPrefixes,
        });

        expect(result?.componentProps.type).toBe(
            NmsNestedPortComponentType.PORT_CARD,
        );
        const ports =
            result?.componentProps.type === NmsNestedPortComponentType.PORT_CARD
                ? result.componentProps.ports
                : [];
        expect(ports.map((port) => port.type)).toEqual([
            NmsPortDetailType.SERVICE_PORT,
            NmsPortDetailType.IP_CONFIG,
            NmsPortDetailType.IP_PREFIXES,
        ]);
        expect(ports[1]).toEqual(expectedIpConfig);
        expect(ports[2]).toEqual(expectedIpPrefixes);
    });

    it('SAPSS details reach the PORT card through the SAP branch and not a sibling SAPSS', () => {
        (getNestedProductBlockByAbsoluteTypePath as jest.Mock).mockReturnValue(
            undefined,
        );

        const sapWithPort = (portSubscriptionId: string) =>
            createNestedProductBlock(
                NmsProductBlockType.SAP,
                [
                    createNestedProductBlock(NmsProductBlockType.PORT, [], {
                        type: NmsProductBlockType.PORT,
                        title: 'PORT-TITLE',
                        portMode: 'tagged',
                    }),
                ],
                {
                    type: NmsProductBlockType.SAP,
                    vlanrange: '99',
                    portSubscriptionId,
                },
            );

        const sapssA = createSapssBlock([
            ipPrefixBlock('101.0.0.0/16', 'LIRSUB1'),
            sapWithPort('PORTSUB-A'),
        ]);
        const sapssB = createSapssBlock([sapWithPort('PORTSUB-B')]);

        const vcBlock = createNestedProductBlock(
            NmsProductBlockType.VC,
            [sapssA, sapssB],
            { type: NmsProductBlockType.VC, title: 'VC-TITLE' },
        );

        const [skipA, skipB] =
            getPortComponents(vcBlock, {})?.nestedComponents ?? [];
        const cardA = skipA?.nestedComponents[1]?.nestedComponents[0];
        const cardB = skipB?.nestedComponents[0]?.nestedComponents[0];

        const portTypes = (card?: NmsNestedPortComponent) =>
            card?.componentProps.type === NmsNestedPortComponentType.PORT_CARD
                ? card.componentProps.ports.map((port) => port.type)
                : [];

        expect(portTypes(cardA)).toEqual([
            NmsPortDetailType.SERVICE_PORT,
            NmsPortDetailType.IP_CONFIG,
            NmsPortDetailType.IP_PREFIXES,
        ]);
        // SAPSS B has no IP_PREFIX children, so only its own IP config follows.
        expect(portTypes(cardB)).toEqual([
            NmsPortDetailType.SERVICE_PORT,
            NmsPortDetailType.IP_CONFIG,
        ]);
    });
});
