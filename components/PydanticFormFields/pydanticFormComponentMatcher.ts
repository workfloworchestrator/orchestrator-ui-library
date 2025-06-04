import type {
    ComponentMatcher,
    PydanticComponentMatcher,
} from 'pydantic-forms';
import { PydanticFormFieldType } from 'pydantic-forms';

import { CustomerSelect, ImsNodeIdSelect, LocationSelect } from './Fields';

enum SurfFieldFormats {
    CUSTOMER_ID = 'customerId',
    LOCATION_CODE = 'locationCode',
    IMS_NODE_ID = 'imsNodeId',
}

export const pydanticFormComponentMatcher: ComponentMatcher = (
    currentMatchers,
) => {
    const customerSelectMatcher: PydanticComponentMatcher = {
        id: 'customer',
        ElementMatch: {
            isControlledElement: true,
            Element: CustomerSelect,
        },
        matcher: (field) => {
            const format = field.format as string;

            return (
                field.type === PydanticFormFieldType.STRING &&
                format === SurfFieldFormats.CUSTOMER_ID
            );
        },
    };

    const locationSelectMatcher: PydanticComponentMatcher = {
        id: 'location',
        ElementMatch: {
            isControlledElement: true,
            Element: LocationSelect,
        },
        matcher: (field) => {
            const format = field.format as string;
            return (
                field.type === PydanticFormFieldType.STRING &&
                format === SurfFieldFormats.LOCATION_CODE
            );
        },
    };

    const imsNodeSelectMatcher: PydanticComponentMatcher = {
        id: 'imsNode',
        ElementMatch: {
            isControlledElement: true,
            Element: ImsNodeIdSelect,
        },
        matcher: (field) => {
            const format = field.format as string;
            return (
                field.type === PydanticFormFieldType.INTEGER &&
                format === SurfFieldFormats.IMS_NODE_ID
            );
        },
    };
    return [
        customerSelectMatcher,
        locationSelectMatcher,
        imsNodeSelectMatcher,
        ...currentMatchers,
    ];
};
