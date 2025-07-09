import type {
    ComponentMatcherExtender,
    PydanticComponentMatcher,
} from 'pydantic-forms';
import { PydanticFormFieldType } from 'pydantic-forms';

import {
    CustomerSelect,
    ImsNodeIdSelect,
    ImsPortIdSelect,
    LocationSelect,
    SubscriptionIdSelect,
    SubscriptionSummary,
    SurfContactPersonField,
    Vlan,
} from './Fields';

enum SurfFieldFormats {
    CUSTOMER_ID = 'customerId',
    LOCATION_CODE = 'locationCode',
    IMS_NODE_ID = 'imsNodeId',
    IMS_PORT_ID = 'imsPortId',
    VLAN = 'vlan',
    SUBSCRIPTION_ID = 'subscriptionId',
    SUBSCRIPTION_SUMMARY = 'subscription',
}

export const surfPydanticFormComponentMatcherExtender: ComponentMatcherExtender =
    (wfoMatchers): PydanticComponentMatcher[] => {
        const customerSelectMatcher: PydanticComponentMatcher = {
            id: 'customer',
            ElementMatch: {
                isControlledElement: true,
                Element: CustomerSelect,
            },
            matcher: ({ type, format }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    (format as string) === SurfFieldFormats.CUSTOMER_ID
                );
            },
        };

        const locationSelectMatcher: PydanticComponentMatcher = {
            id: 'location',
            ElementMatch: {
                isControlledElement: true,
                Element: LocationSelect,
            },
            matcher: ({ type, format }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    (format as string) === SurfFieldFormats.LOCATION_CODE
                );
            },
        };

        const imsNodeSelectMatcher: PydanticComponentMatcher = {
            id: 'imsNode',
            ElementMatch: {
                isControlledElement: true,
                Element: ImsNodeIdSelect,
            },
            matcher: ({ type, format }) => {
                return (
                    type === PydanticFormFieldType.INTEGER &&
                    (format as string) === SurfFieldFormats.IMS_NODE_ID
                );
            },
        };

        const contactNameField: PydanticComponentMatcher = {
            id: 'contactNameField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfContactPersonField,
            },
            matcher: ({ id, type }) => {
                return (
                    type === PydanticFormFieldType.OBJECT &&
                    id === 'contact_persons'
                );
            },
        };

        const imsPortIdSelectMatcher: PydanticComponentMatcher = {
            id: 'imsPortId',
            ElementMatch: {
                isControlledElement: true,
                Element: ImsPortIdSelect,
            },
            matcher: (field) => {
                const format = field.format as string;
                return (
                    field.type === PydanticFormFieldType.INTEGER &&
                    format === SurfFieldFormats.IMS_PORT_ID
                );
            },
        };

        const subscriptionIdSelectMatcher: PydanticComponentMatcher = {
            id: 'subscriptionId',
            ElementMatch: {
                isControlledElement: true,
                Element: SubscriptionIdSelect,
            },
            matcher: (field) => {
                const format = field.format as string;
                return (
                    field.type === PydanticFormFieldType.STRING &&
                    format === SurfFieldFormats.SUBSCRIPTION_ID
                );
            },
        };

        const vlanFieldMatcher: PydanticComponentMatcher = {
            id: 'vlan',
            ElementMatch: {
                isControlledElement: true,
                Element: Vlan,
            },
            matcher: (field) => {
                const format = field.format as string;
                return (
                    field.type === PydanticFormFieldType.STRING &&
                    format === SurfFieldFormats.VLAN
                );
            },
        };

        const subscriptionSummaryMatcher: PydanticComponentMatcher = {
            id: 'subscriptionSummary',
            ElementMatch: {
                isControlledElement: false,
                Element: SubscriptionSummary,
            },
            matcher: (field) => {
                const format = field.format as string;
                return (
                    field.type === PydanticFormFieldType.STRING &&
                    format === SurfFieldFormats.SUBSCRIPTION_SUMMARY
                );
            },
        };

        return [
            customerSelectMatcher,
            locationSelectMatcher,
            imsNodeSelectMatcher,
            contactNameField,
            subscriptionSummaryMatcher,
            imsPortIdSelectMatcher,
            subscriptionIdSelectMatcher,
            vlanFieldMatcher,
            ...wfoMatchers,
        ];
    };
