import {
    NmsServiceProductBlock,
    NmsServiceProductBlockInstance,
    ProductBlockName,
} from '@/types';

import {
    NmsNestedProductBlock,
    NmsProductBlockInstanceValues,
    NmsProductBlockType,
} from './types';
import {
    getNestedProductBlockByAbsoluteTypePath,
    getNestedProductBlocksByType,
} from './utils';
import {
    flattenESIs,
    getEsis,
    getNmsFieldValue,
    getSaps,
    isPort,
    mapProductBlockInstanceValuesToNmsProductBlocks,
} from './utils';

const mockSubscriptionInstance = {
    subscriptionId: 'mock-subscription-id',
    description: 'mock-subscription-description',
    customer: {
        fullname: 'mock-customer-fullname',
        shortcode: 'mock-customer-shortcode',
        customerId: 'mock-customer-id',
    },
};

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

const productBlocks: NmsServiceProductBlock[] = [
    {
        id: 1,
        parent: 0,
        productBlockName: ProductBlockName.UNKNOWN,
        productBlockInstanceValues: [],
        children: [],
        subscriptionInstanceId: 'subId-1',
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        title: 'NMS Service',
    },
    {
        id: 2,
        parent: 1,
        productBlockName: ProductBlockName.ESI,
        productBlockInstanceValues: [],
        children: [],
        subscriptionInstanceId: 'subId-2',
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        title: 'ESI 1234',
    },
    {
        id: 3,
        parent: 2,
        productBlockName: ProductBlockName.SAP,
        productBlockInstanceValues: [],
        children: [],
        subscriptionInstanceId: 'subId-3',
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        title: 'SAP of ESI 1234',
    },
    {
        id: 4,
        parent: 1,
        productBlockName: ProductBlockName.SAP,
        productBlockInstanceValues: [],
        children: [],
        subscriptionInstanceId: 'subId-4',
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        title: 'SAP 1',
    },
    {
        id: 5,
        parent: 1,
        productBlockName: ProductBlockName.SAP,
        productBlockInstanceValues: [],
        children: [],
        subscriptionInstanceId: 'subId-5',
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        title: 'SAP 2',
    },
    {
        id: 6,
        parent: 4,
        productBlockName: ProductBlockName.IRB,
        productBlockInstanceValues: [],
        children: [],
        subscriptionInstanceId: 'subId-6',
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        title: 'IRB of SAP 1',
    },
];

describe('DEPRECATED Product Block Utilities', () => {
    // Complete mock product block instance for testing
    const mockProductBlockInstance: NmsServiceProductBlockInstance = {
        id: 0,
        subscriptionInstanceId: 'mock-subscription-instance-id',
        parent: null, // or another appropriate mock value
        inUseByRelations: [],
        subscription: mockSubscriptionInstance,
        productBlockInstanceValues: [
            { field: 'name', value: 'SP' },
            { field: 'title', value: 'Sample Title' },
        ],
    };

    describe('isPort()', () => {
        it('returns true for a product block with a port type name', () => {
            expect(isPort(productBlocks[5])).toBe(true);
        });

        it('returns false for a product block with a non-port type name', () => {
            expect(isPort(productBlocks[4])).toBe(false);
        });
    });

    describe('getNmsFieldValue()', () => {
        it('returns the field value as a string if the field exists', () => {
            expect(getNmsFieldValue(mockProductBlockInstance, 'title')).toBe(
                'Sample Title',
            );
        });

        it('returns "-" if the field does not exist', () => {
            expect(
                getNmsFieldValue(mockProductBlockInstance, 'nonExistentField'),
            ).toBe('-');
        });
    });

    describe('mapProductBlockInstanceValuesToNmsProductBlocks()', () => {
        it('maps product block instances to NMS product blocks correctly', () => {
            const productBlocks: NmsServiceProductBlockInstance[] = [
                {
                    id: 1,
                    subscriptionInstanceId: 'mock-subscription-instance-id-1',
                    parent: null,
                    inUseByRelations: [],
                    subscription: mockSubscriptionInstance,
                    productBlockInstanceValues: [
                        { field: 'name', value: 'SN8 L2VPN ESI' },
                        { field: 'title', value: 'Block Title' },
                    ],
                },
            ];

            const mappedBlocks =
                mapProductBlockInstanceValuesToNmsProductBlocks(productBlocks);

            expect(mappedBlocks).toHaveLength(1);
            expect(mappedBlocks[0]).toEqual({
                id: 1,
                subscriptionInstanceId: 'mock-subscription-instance-id-1',
                parent: null,
                inUseByRelations: [],
                subscription: mockSubscriptionInstance,
                productBlockInstanceValues: [
                    { field: 'name', value: 'SN8 L2VPN ESI' },
                    { field: 'title', value: 'Block Title' },
                ],
                productBlockName: ProductBlockName.ESI,
                title: 'Block Title',
                children: [],
            });
        });

        it('assigns UNKNOWN if product block name is invalid', () => {
            const productBlocks: NmsServiceProductBlockInstance[] = [
                {
                    id: 1,
                    subscriptionInstanceId: 'mock-subscription-instance-id-2',
                    parent: null,
                    inUseByRelations: [],
                    subscription: mockSubscriptionInstance,
                    productBlockInstanceValues: [
                        { field: 'name', value: 'InvalidName' },
                        { field: 'title', value: 'Block Title' },
                    ],
                },
            ];

            const mappedBlocks =
                mapProductBlockInstanceValuesToNmsProductBlocks(productBlocks);

            expect(mappedBlocks[0].productBlockName).toBe(
                ProductBlockName.UNKNOWN,
            );
        });
    });

    describe('Product Block Utility Functions', () => {
        describe('getSaps()', () => {
            it('retrieves SAP product blocks not children of ESI, and appends children', () => {
                const saps = getSaps(productBlocks);
                expect(saps).toHaveLength(2); // Only ProductBlock with ID 3
                expect(saps[0].children).toHaveLength(1); // Children of product block ID 3
                expect(saps[0].id).toBe(4);
            });
        });

        describe('getEsis()', () => {
            it('retrieves all ESI product blocks and appends children', () => {
                const esis = getEsis(productBlocks);
                expect(esis).toHaveLength(1); // One ESI product block
                expect(esis[0].children).toHaveLength(1); // ESI ID 1 should have one SAP child
                expect(esis[0].children[0].productBlockName).toBe(
                    ProductBlockName.SAP,
                ); // Child should be SAP
            });
        });
    });

    describe('flattenESIs()', () => {
        it('flattens ESI blocks correctly with SAP and other children', () => {
            const mockESIs: NmsServiceProductBlock[] = [
                {
                    id: 2,
                    parent: 1,
                    productBlockName: ProductBlockName.ESI,
                    productBlockInstanceValues: [],
                    children: [
                        {
                            id: 3,
                            parent: 2,
                            productBlockName: ProductBlockName.SAP,
                            productBlockInstanceValues: [
                                { field: 'vlanrange', value: 'VLAN123' },
                            ],
                            children: [
                                {
                                    id: 6,
                                    parent: 4,
                                    productBlockName: ProductBlockName.IRB,
                                    productBlockInstanceValues: [],
                                    children: [],
                                    subscriptionInstanceId: 'subId-6',
                                    inUseByRelations: [],
                                    subscription: mockSubscriptionInstance,
                                    title: 'IRB of SAP 1',
                                },
                            ],
                            subscriptionInstanceId: 'subId-3',
                            inUseByRelations: [],
                            subscription: mockSubscriptionInstance,
                            title: 'SAP of ESI 1234',
                        },
                    ],
                    subscriptionInstanceId: 'subId-2',
                    inUseByRelations: [],
                    subscription: mockSubscriptionInstance,
                    title: 'ESI 1234',
                },
            ];

            const expectedOutput: NmsServiceProductBlock[] = [
                {
                    id: 2,
                    parent: 1,
                    productBlockName: ProductBlockName.ESI,
                    productBlockInstanceValues: [],
                    children: [
                        {
                            id: 6,
                            parent: 4,
                            productBlockName: ProductBlockName.IRB,
                            productBlockInstanceValues: [],
                            children: [],
                            vlanId: 'VLAN123',
                            subscriptionInstanceId: 'subId-6',
                            inUseByRelations: [],
                            subscription: mockSubscriptionInstance,
                            title: 'IRB of SAP 1',
                        },
                    ],
                    subscriptionInstanceId: 'subId-2',
                    inUseByRelations: [],
                    subscription: mockSubscriptionInstance,
                    title: 'ESI 1234',
                },
            ];

            const result = flattenESIs(mockESIs);
            expect(result).toEqual(expectedOutput);
        });
    });
});

describe('getNestedProductBlockByType', () => {
    const mockNestedProductBlock = createNestedProductBlock(
        NmsProductBlockType.SUBSCRIPTION,
        [
            createNestedProductBlock(NmsProductBlockType.CUSTOMER, [
                createNestedProductBlock(NmsProductBlockType.PRODUCT),
            ]),
            createNestedProductBlock(NmsProductBlockType.PORT),
        ],
    );

    it('should find a direct child block', () => {
        const typePath = [NmsProductBlockType.CUSTOMER];
        const result = getNestedProductBlockByAbsoluteTypePath(
            mockNestedProductBlock,
            typePath,
        );

        expect(result).toBeDefined();
        expect(result?.type).toBe(NmsProductBlockType.CUSTOMER);
    });

    it('should find a nested block two levels deep', () => {
        const typePath = [
            NmsProductBlockType.CUSTOMER,
            NmsProductBlockType.PRODUCT,
        ];
        const result = getNestedProductBlockByAbsoluteTypePath(
            mockNestedProductBlock,
            typePath,
        );

        expect(result).toBeDefined();
        expect(result?.type).toBe(NmsProductBlockType.PRODUCT);
    });

    it('should return undefined when path does not exist', () => {
        const typePath = [
            NmsProductBlockType.CUSTOMER,
            NmsProductBlockType.UNKNOWN,
        ];
        const result = getNestedProductBlockByAbsoluteTypePath(
            mockNestedProductBlock,
            typePath,
        );

        expect(result).toBeUndefined();
    });
});

describe('getNestedProductBlcksByType', () => {
    const mockNestedProductBlock = createNestedProductBlock(
        NmsProductBlockType.SUBSCRIPTION,
        [
            createNestedProductBlock(NmsProductBlockType.CUSTOMER, [
                createNestedProductBlock(NmsProductBlockType.PRODUCT),
                createNestedProductBlock(NmsProductBlockType.PRODUCT, [
                    createNestedProductBlock(NmsProductBlockType.PORT, [
                        createNestedProductBlock(NmsProductBlockType.VC, [
                            createNestedProductBlock(
                                NmsProductBlockType.PORT,
                                [],
                            ),
                        ]),
                    ]),
                ]),
            ]),
            createNestedProductBlock(NmsProductBlockType.PORT, [], {
                type: NmsProductBlockType.PORT,
                subscriptionInstanceId: 'subId-port-2',
                title: 'Port 2',
                portMode: 'mode-2',
                imsCircuitId: 'ims-2',
            }),
        ],
    );

    it('should find all port blocks from different levels', () => {
        const result = getNestedProductBlocksByType(
            mockNestedProductBlock,
            NmsProductBlockType.PORT,
        );
        expect(result.length).toBe(2);
    });

    it('should return empty array when for no results', () => {
        const result = getNestedProductBlocksByType(
            mockNestedProductBlock,
            'FAKE_TYPE' as NmsProductBlockType,
        );
        expect(result).toEqual([]);
    });
});
