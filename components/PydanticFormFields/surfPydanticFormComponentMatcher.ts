import {
    ComponentMatcherExtender,
    PydanticComponentMatcher,
    PydanticFormFieldType,
    zodValidationPresets,
} from 'pydantic-forms';

import { SurfContactEmailPhoneField } from '@/components/PydanticFormFields/Fields/SurfContactEmailPhoneField';
import { SurfContactNameField } from '@/components/PydanticFormFields/Fields/SurfContactNameField';

import {
    SurfAcceptField,
    SurfAsPrependField,
    SurfCustomerSelect,
    SurfDropdownField,
    SurfFileUploadField,
    SurfImsNodeIdSelect,
    SurfImsPortIdSelect,
    SurfIpNetworkField,
    SurfIpPrefixField,
    SurfLocationSelect,
    SurfOptGroup,
    SurfRfoLabel,
    SurfSubscriptionIdSelect,
    SurfSubscriptionSummary,
    SurfTimestampField,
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
    FILE = 'file',
    OPT_GROUP = 'optGroup',
    IPVANYNETWORK = 'ipvanynetwork',
    ACCEPT = 'accept',
}

const CUSTOMER_FIELD_TITLE = 'Customer';

export const surfPydanticFormComponentMatcherExtender: ComponentMatcherExtender =
    (wfoMatchers): PydanticComponentMatcher[] => {
        const customerSelectMatcher: PydanticComponentMatcher = {
            id: 'customer',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfCustomerSelect,
            },
            matcher: ({ type, title }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    title === CUSTOMER_FIELD_TITLE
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

        const contactPersonNameField: PydanticComponentMatcher = {
            id: 'SurfContactNameField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfContactNameField,
            },
            matcher: ({ format, type }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    (format as string) === 'contactPersonName'
                );
            },
        };

        const contactPersonEmailField: PydanticComponentMatcher = {
            id: 'SurfContactEmailField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfContactEmailPhoneField,
            },
            matcher: ({ format, type }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    (format as string) === 'email'
                );
            },
        };

        const contactPersonPhoneField: PydanticComponentMatcher = {
            id: 'SurfContactPhoneField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfContactEmailPhoneField,
            },
            matcher: ({ title, type }) => {
                return (
                    type === PydanticFormFieldType.STRING && title === 'Phone'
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

        const buttonTypesMatcher: PydanticComponentMatcher = {
            id: 'buttonTypes',
            ElementMatch: {
                isControlledElement: false,
                Element: () => null,
            },
            matcher: ({ type, title }) => {
                return (
                    [
                        PydanticFormFieldType.STRING,
                        PydanticFormFieldType.OBJECT,
                    ].includes(type) &&
                    ['ButtonConfig', 'Buttons', 'ButtonColor'].includes(title)
                );
            },
        };

        const timestampField: PydanticComponentMatcher = {
            id: 'timestampField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfTimestampField,
            },
            matcher: ({ type, format }) => {
                return (
                    type === PydanticFormFieldType.NUMBER &&
                    format === 'timestamp'
                );
            },
        };

        const acceptField: PydanticComponentMatcher = {
            id: 'acceptField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfAcceptField,
            },
            matcher: ({ format }) => {
                return (format as string) === SurfFieldFormats.ACCEPT;
            },
        };

        const dropdownFieldMatcher: PydanticComponentMatcher = {
            id: 'dropdownField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfDropdownField,
            },
            matcher: ({ type, schema, format }) => {
                const hasEnum = Array.isArray(schema?.enum);
                const hasNestedEnum = Array.isArray(schema?.anyOf?.[0]?.enum);
                return (
                    type === PydanticFormFieldType.STRING &&
                    (format as string) !== SurfFieldFormats.ACCEPT &&
                    (hasEnum || hasNestedEnum)
                );
            },
        };

        const rfoFieldMatcher: PydanticComponentMatcher = {
            id: 'rfoField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfFileUploadField,
            },
            matcher: ({ format }) => {
                return format === 'file';
            },
        };

        const rfoLabel: PydanticComponentMatcher = {
            id: 'rfoLabel',
            ElementMatch: {
                isControlledElement: false,
                Element: SurfRfoLabel,
            },
            matcher: ({ type, title }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    title === 'Upload Rfo Report Label'
                );
            },
        };

        const ipPrefixMatcher: PydanticComponentMatcher = {
            id: 'ipPrefix',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfIpPrefixField,
            },
            matcher: (field) => {
                return (
                    field.type === PydanticFormFieldType.STRING &&
                    field.title === 'IP Prefix'
                );
            },
        };

        const ipNetworkField: PydanticComponentMatcher = {
            id: 'ip_lir_prefix',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfIpNetworkField,
            },
            matcher: (field) => {
                return (
                    (field.format as string) === SurfFieldFormats.IPVANYNETWORK
                );
            },
        };

        const asPrepend: PydanticComponentMatcher = {
            id: 'asPrepend',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfAsPrependField,
            },
            matcher: (field) => {
                return (
                    field.type === PydanticFormFieldType.INTEGER &&
                    field.title === 'AS Prepend'
                );
            },
            validator: zodValidationPresets.integer,
        };

        return [
            optGroupMatcher,
            customerSelectMatcher,
            locationSelectMatcher,
            imsNodeSelectMatcher,
            contactPersonNameField,
            contactPersonEmailField,
            contactPersonPhoneField,
            subscriptionSummaryMatcher,
            imsPortIdSelectMatcher,
            subscriptionIdSelectMatcher,
            vlanFieldMatcher,
            buttonTypesMatcher,
            timestampField,
            dropdownFieldMatcher,
            rfoFieldMatcher,
            rfoLabel,
            ipNetworkField,
            ipPrefixMatcher,
            acceptField,
            asPrepend,
            ...wfoMatchers,
        ];
    };
