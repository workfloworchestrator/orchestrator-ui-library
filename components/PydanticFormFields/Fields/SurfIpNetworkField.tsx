import React, { useEffect, useState } from 'react';

import type { PydanticFormControlledElement } from 'pydantic-forms';

import { EuiFormRow } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfSplitPrefix } from '@/components/PydanticFormFields';

import { getCommonFormFieldStyles } from './styles';

export enum IpVersion {
    IPv4,
    IPv6,
}

export const IP_SUB_PREFIX_FORM_NAME = 'ip_sub_prefix';

export function getUsedPrefixMin(
    netmask: number,
    prefixMin: number | string | string[] | undefined,
    name: string,
    defaultPrefixLen?: string,
) {
    const defaultNetMaskInt = defaultPrefixLen
        ? parseInt(defaultPrefixLen, 10)
        : undefined;
    const prefixMinInt = prefixMin
        ? parseInt(prefixMin.toString(), 10)
        : undefined;
    const numberToAdd =
        defaultNetMaskInt && defaultNetMaskInt === netmask ? 1 : 0;

    if (prefixMinInt !== undefined && prefixMin !== null) {
        if (name === IP_SUB_PREFIX_FORM_NAME) {
            return prefixMinInt + numberToAdd;
        } else {
            return prefixMinInt;
        }
    }

    if (netmask < 32 && name === IP_SUB_PREFIX_FORM_NAME) {
        return netmask + numberToAdd;
    }

    return netmask;
}

export const getMinOptionPrefixLength = (netmask: string, formName: string) => {
    const netMaskInt = parseInt(netmask, 10);
    return netMaskInt < 32 && formName === IP_SUB_PREFIX_FORM_NAME
        ? netMaskInt + 1
        : netMaskInt;
};

export const SurfIpNetworkField: PydanticFormControlledElement = ({
    name,
    onChange,
    value,
    disabled,
    pydanticFormField,
}) => {
    const { formRowStyle } = useWithOrchestratorTheme(getCommonFormFieldStyles);
    const [selectedDesiredPrefix, setSelectedDesiredPrefix] = useState<
        string | undefined
    >();
    const defaultValue = pydanticFormField?.default as string | undefined;

    useEffect(() => {
        setSelectedDesiredPrefix(value);
    }, [value]);
    const { id } = pydanticFormField;

    return (
        <EuiFormRow css={formRowStyle} id={id} fullWidth>
            <section className="ipblock-selector">
                <div id={id}>
                    {selectedDesiredPrefix && (
                        <SurfSplitPrefix
                            id={id}
                            formName={name}
                            onChange={(prefix: string) => {
                                if (!disabled) {
                                    onChange(prefix);
                                }
                            }}
                            selectedDesiredPrefix={selectedDesiredPrefix}
                            defaultValue={defaultValue}
                        />
                    )}
                </div>
            </section>
        </EuiFormRow>
    );
};
