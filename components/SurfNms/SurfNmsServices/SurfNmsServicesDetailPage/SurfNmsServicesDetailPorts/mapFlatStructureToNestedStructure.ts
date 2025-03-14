export type FlatStructure<T> = T & {
    id: number;
    parentId: null | number;
};

export type NestedStructure<T, TChildren = T> = FlatStructure<T> & {
    children: Array<NestedStructure<TChildren>>;
};

/*
 * The function basically converts an array of objects to a nested structure.
 * These objects are assumed to extend the FlatStructure type.
 * FlatStructure (id, parent) => NestedStructure (id, parent, children)
 */
export const mapFlatStructureToNestedStructure = <T extends object>(
    flatStructure: Array<FlatStructure<T>>,
): Array<NestedStructure<T>> => {
    const dataWithChildren: Array<T & NestedStructure<T>> = flatStructure.map(
        (item) => ({ ...item, children: [] }),
    );

    const dataMap: Map<number, FlatStructure<T> & NestedStructure<T>> =
        new Map();
    dataWithChildren.forEach((item) => dataMap.set(item.id, item));

    dataWithChildren.forEach((item) => {
        if (item.parentId === null) {
            return;
        }

        const currentItem = dataMap.get(item.id);
        const parentItem = dataMap.get(item.parentId);
        if (currentItem && parentItem) {
            parentItem.children.push(currentItem);
        }
    });

    return Array.from(dataMap.values()).filter(
        (item) => item.parentId === null,
    );
};
