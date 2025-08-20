import type {
    ComponentMatcherExtender,
    PydanticComponentMatcher,
} from 'pydantic-forms';
import { PydanticFormFieldType } from 'pydantic-forms';

import {
    SurfContactPersonField,
    SurfCustomerSelect,
    SurfImsNodeIdSelect,
    SurfImsPortIdSelect,
    SurfLocationSelect,
    SurfOptGroup,
    SurfSubscriptionIdSelect,
    SurfSubscriptionSummary,
    SurfVlan,
} from './Fields';

enum SurfFieldFormats {
    CUSTOMER_ID = 'customerId',
    LOCATION_CODE = 'locationCode',
    IMS_NODE_ID = 'imsNodeId',
    IMS_PORT_ID = 'imsPortId',
    VLAN = 'vlan',
    SUBSCRIPTION_ID = 'subscriptionId',
    SUBSCRIPTION_SUMMARY = 'subscription',
    OPT_GROUP = 'optGroup',
}

export const surfPydanticFormComponentMatcherExtender: ComponentMatcherExtender =
    (wfoMatchers): PydanticComponentMatcher[] => {
        const customerSelectMatcher: PydanticComponentMatcher = {
            id: 'customer',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfCustomerSelect,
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
                Element: SurfLocationSelect,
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
                Element: SurfImsNodeIdSelect,
            },
            matcher: ({ type, format }) => {
                return (
                    type === PydanticFormFieldType.INTEGER &&
                    (format as string) === SurfFieldFormats.IMS_NODE_ID
                );
            },
        };

        const contactPersonField: PydanticComponentMatcher = {
            id: 'SurfContactPersonField',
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
                Element: SurfImsPortIdSelect,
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
                Element: SurfSubscriptionIdSelect,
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
                Element: SurfVlan,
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
                Element: SurfSubscriptionSummary,
            },
            matcher: (field) => {
                const format = field.format as string;
                return (
                    field.type === PydanticFormFieldType.STRING &&
                    format === SurfFieldFormats.SUBSCRIPTION_SUMMARY
                );
            },
        };

        const optGroupMatcher: PydanticComponentMatcher = {
            id: 'optGroup',
            ElementMatch: {
                isControlledElement: false,
                Element: SurfOptGroup,
            },
            matcher: (field) => {
                const format = field.format as string;
                const type = field.type as PydanticFormFieldType;

                return (
                    type === PydanticFormFieldType.OBJECT &&
                    format === SurfFieldFormats.OPT_GROUP
                );
            },
        };

        return [
            optGroupMatcher,
            customerSelectMatcher,
            locationSelectMatcher,
            imsNodeSelectMatcher,
            contactPersonField,
            subscriptionSummaryMatcher,
            imsPortIdSelectMatcher,
            subscriptionIdSelectMatcher,
            vlanFieldMatcher,
            ...wfoMatchers,
        ];
    };
