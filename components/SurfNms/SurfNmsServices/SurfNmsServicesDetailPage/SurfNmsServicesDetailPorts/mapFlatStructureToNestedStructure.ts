export type FlatStructure = {
    id: number;
    parent: null | number;
};

export type NestedStructure<T> = FlatStructure & {
    children: Array<T & NestedStructure<T>>;
};

/*
 * The function basically converts an array of objects to a nested structure.
 * These objects are assumed to extend the FlatStructure type.
 * FlatStructure (id, parent) => NestedStructure (id, parent, children)
 */
export const mapFlatStructureToNestedStructure = <T extends object>(
    flatStructure: Array<T & FlatStructure>,
): Array<T & NestedStructure<T>> => {
    const dataWithChildren: Array<T & NestedStructure<T>> = flatStructure.map(
        (item) => ({ ...item, children: [] }),
    );

    const dataMap: Map<number, T & FlatStructure & NestedStructure<T>> =
        new Map();
    dataWithChildren.forEach((item) => dataMap.set(item.id, item));

    dataWithChildren.forEach((item) => {
        if (item.parent === null) {
            return;
        }

        const currentItem = dataMap.get(item.id);
        const parentItem = dataMap.get(item.parent);
        if (currentItem && parentItem) {
            parentItem.children.push(currentItem);
        }
    });

    return Array.from(dataMap.values()).filter((item) => item.parent === null);
};
