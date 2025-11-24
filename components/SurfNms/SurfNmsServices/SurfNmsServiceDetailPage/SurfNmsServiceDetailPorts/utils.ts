import { ProductBlockInstance } from '@orchestrator-ui/orchestrator-ui-components';

import {
    NmsServiceProductBlock,
    NmsServiceProductBlockInstance,
    ProductBlockName,
} from '@/types';

import { NmsProductBlockType } from './types';
import type { NmsNestedProductBlock } from './types';

/* DEPRECATED */
const portTypes = [ProductBlockName.SP, ProductBlockName.IRB];

export const isPort = (productBlock: NmsServiceProductBlock): boolean =>
    portTypes.includes(productBlock.productBlockName);

export const getNmsFieldValue = (
    productBlock: ProductBlockInstance,
    field: string,
) => {
    return (
        productBlock?.productBlockInstanceValues
            .find((fieldValue) => fieldValue.field === field)
            ?.value?.toString() ?? '-'
    );
};

function stringtoProductBlockName(name: string): ProductBlockName {
    if (Object.values(ProductBlockName).includes(name as ProductBlockName)) {
        return name as ProductBlockName;
    }
    return ProductBlockName.UNKNOWN;
}

export const mapProductBlockInstanceValuesToNmsProductBlocks = (
    productBlocks: NmsServiceProductBlockInstance[],
): NmsServiceProductBlock[] => {
    return productBlocks.map((productBlock) => {
        const productBlockName = getNmsFieldValue(productBlock, 'name');
        return {
            ...productBlock,
            title: getNmsFieldValue(productBlock, 'title'),
            productBlockName: stringtoProductBlockName(productBlockName),
            children: [],
        };
    });
};

export const addChildren = (
    productBlocks: NmsServiceProductBlock[],
    parentId: number,
    vlanId: string,
): NmsServiceProductBlock[] =>
    productBlocks
        .filter((pb) => pb.parent === parentId)
        .map((pb) => ({
            ...pb,
            children: addChildren(productBlocks, pb.id, vlanId),
            vlanId,
        }));

const notChildrenOfEsi = (
    productBlock: NmsServiceProductBlock,
    allProductBlocks: NmsServiceProductBlock[],
): boolean => {
    return allProductBlocks.some(
        (pb) =>
            pb.id === productBlock.parent &&
            productBlock.productBlockName === ProductBlockName.SAP &&
            pb.productBlockName !== ProductBlockName.ESI,
    );
};

export const getSaps = (
    productBlocks: NmsServiceProductBlock[],
): NmsServiceProductBlock[] => {
    return productBlocks
        .filter((pb) => notChildrenOfEsi(pb, productBlocks))
        .map((productBlock) => ({
            ...productBlock,
            children: addChildren(
                productBlocks,
                productBlock.id,
                getNmsFieldValue(productBlock, 'vlanrange'),
            ),
        }));
};

export const getEsis = (productBlocks: NmsServiceProductBlock[]) => {
    return productBlocks
        .filter((pb) => pb.productBlockName === ProductBlockName.ESI)
        .map((pb) => ({
            ...pb,
            children: addChildren(
                productBlocks,
                pb.id,
                getNmsFieldValue(pb, 'vlanrange'),
            ),
        }));
};

export const flattenESIs = (
    esis: NmsServiceProductBlock[],
): NmsServiceProductBlock[] => {
    return esis.map((esi) => {
        const flattenedChildren = esi.children.flatMap(
            (child: NmsServiceProductBlock): NmsServiceProductBlock[] => {
                const vlanId = getNmsFieldValue(child, 'vlanrange') as string;
                if (child.productBlockName === ProductBlockName.SAP) {
                    return child.children.map(
                        (grandchild: NmsServiceProductBlock) => ({
                            ...grandchild,
                            vlanId: vlanId,
                        }),
                    );
                } else {
                    return [
                        {
                            ...child,
                            children: flattenESIs(child.children),
                        },
                    ];
                }
            },
        );

        return {
            ...esi,
            children: flattenedChildren,
        };
    });
};

/* END DEPRECATED */

export const getNestedProductBlockByAbsoluteTypePath = (
    nmsNestedProductBlock: NmsNestedProductBlock,
    typePath: NmsProductBlockType[],
): NmsNestedProductBlock | undefined => {
    const currentType = typePath.shift();
    const nestedObject = nmsNestedProductBlock.productBlocks.find(
        (productBlock) => productBlock.type === currentType,
    );

    if (typePath.length > 0 && nestedObject) {
        return getNestedProductBlockByAbsoluteTypePath(nestedObject, typePath);
    } else {
        return nestedObject;
    }
};

export const getNestedProductBlocksByType = (
    nmsNestedProductBlock: NmsNestedProductBlock,
    type: NmsProductBlockType,
): NmsNestedProductBlock[] => {
    return nmsNestedProductBlock.productBlocks
        .map((productBlock) => {
            if (productBlock.type === type) {
                return productBlock;
            } else {
                return getNestedProductBlocksByType(productBlock, type);
            }
        })
        .flat();
};
