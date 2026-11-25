import {
    ComponentMatcherExtender,
    PydanticComponentMatcher,
    PydanticFormFieldFormat,
    PydanticFormFieldType,
    zodValidationPresets,
} from 'pydantic-forms';

import { WfoMultiCheckboxField } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfAsPrependField } from '@/components/PydanticFormFields/Fields/SurfAsPrependField';
import { SurfContactEmailPhoneField } from '@/components/PydanticFormFields/Fields/SurfContactEmailPhoneField';
import {
    SurfContactListField,
    isContactListField,
} from '@/components/PydanticFormFields/Fields/SurfContactListField';
import { SurfContactNameField } from '@/components/PydanticFormFields/Fields/SurfContactNameField';

import {
    SurfAcceptField,
    SurfBooleanToggleField,
    SurfCustomerSelect,
    SurfDropdownField,
    SurfFileUploadField,
    SurfImsNodeIdSelect,
    SurfImsPortIdSelect,
    SurfIpNetworkField,
    SurfIpPrefixField,
    SurfLabelList,
    SurfLocationSelect,
    SurfOptGroup,
    SurfRfoLabel,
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
    FILE = 'file',
    OPT_GROUP = 'optGroup',
    IPVANYNETWORK = 'ipvanynetwork',
    ACCEPT = 'accept',
    MULTI_CHECKBOX = 'multiCheckbox',
    LINK_MEMBERS = 'link_members',
}

export const surfPydanticFormComponentMatcherExtender: ComponentMatcherExtender =
    (wfoMatchers): PydanticComponentMatcher[] => {
        const customerSelectMatcher: PydanticComponentMatcher = {
            id: 'customer',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfCustomerSelect,
            },
            matcher: (field) => {
                const { type, format } = field;

                return (
                    type === PydanticFormFieldType.STRING &&
                    (format as string) === SurfFieldFormats.CUSTOMER_ID
                );
            },
        };

        // The default matchers only render checkboxes for at most 5 options; this format forces them for any count.
        const multiCheckboxMatcher: PydanticComponentMatcher = {
            id: 'multiCheckbox',
            ElementMatch: {
                isControlledElement: true,
                Element: WfoMultiCheckboxField,
            },
            matcher: ({ type, format, id }) => {
                return (
                    type === PydanticFormFieldType.ARRAY &&
                    (format as string) === SurfFieldFormats.MULTI_CHECKBOX &&
                    id === SurfFieldFormats.LINK_MEMBERS
                );
            },
            validator: zodValidationPresets.multiSelect,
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

        const contactListMatcher: PydanticComponentMatcher = {
            id: 'SurfContactListField',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfContactListField,
            },
            matcher: (field) =>
                field.type === PydanticFormFieldType.ARRAY &&
                isContactListField(field),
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
            matcher: ({ type, id }) => {
                return type === PydanticFormFieldType.STRING && id === 'phone';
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
            matcher: (field) => {
                const { type, schema, format } = field;
                const hasEnum = Array.isArray(schema?.enum);
                const hasNestedEnum = Array.isArray(schema?.anyOf?.[0]?.enum);
                const supportsLocalOptions =
                    type === PydanticFormFieldType.STRING &&
                    (format as string) !== SurfFieldFormats.ACCEPT &&
                    (format as string) !== PydanticFormFieldFormat.RADIO &&
                    (hasEnum || hasNestedEnum);
                return supportsLocalOptions;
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
            matcher: ({ type, id }) => {
                return (
                    type === PydanticFormFieldType.STRING &&
                    id === 'upload_rfo_report_label'
                );
            },
        };

        const ipPrefixMatcher: PydanticComponentMatcher = {
            id: 'ipPrefix',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfIpPrefixField,
            },
            matcher: ({ type, id }) => {
                return (
                    type === PydanticFormFieldType.STRING && id === 'ip_prefix'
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

        const labelListMatcher: PydanticComponentMatcher = {
            id: 'labelList',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfLabelList,
            },
            matcher: ({ type, arrayItem }) => {
                return (
                    type === PydanticFormFieldType.ARRAY &&
                    arrayItem?.format === PydanticFormFieldFormat.LABEL
                );
            },
        };

        const booleanToggle: PydanticComponentMatcher = {
            id: 'booleanToggle',
            ElementMatch: {
                isControlledElement: true,
                Element: SurfBooleanToggleField,
            },
            matcher: (field) => {
                return field.type === PydanticFormFieldType.BOOLEAN;
            },
        };

        return [
            optGroupMatcher,
            multiCheckboxMatcher,
            customerSelectMatcher,
            locationSelectMatcher,
            imsNodeSelectMatcher,
            contactListMatcher,
            contactPersonNameField,
            contactPersonEmailField,
            contactPersonPhoneField,
            subscriptionSummaryMatcher,
            imsPortIdSelectMatcher,
            subscriptionIdSelectMatcher,
            vlanFieldMatcher,
            dropdownFieldMatcher,
            rfoFieldMatcher,
            rfoLabel,
            ipNetworkField,
            ipPrefixMatcher,
            acceptField,
            asPrepend,
            booleanToggle,
            labelListMatcher,
            ...wfoMatchers,
        ];
    };
