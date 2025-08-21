import React, { useEffect, useState } from 'react';

import { useRouter } from 'next/router';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { EuiFormRow } from '@elastic/eui';
import {
    getCommonFormFieldStyles,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfSplitPrefix } from '@/components/PydanticFormFields';

export function getUsedPrefixMin(
    netmask: string,
    prefixMin: number | undefined,
    name: string,
) {
    const netMaskInt = parseInt(netmask, 10);
    return (
        prefixMin ??
        (netMaskInt < 32 && name === 'ip_sub_prefix'
            ? netMaskInt + 1
            : netMaskInt)
    );
}

export const SurfIpNetworkField: PydanticFormControlledElement = ({
    name,
    onChange,
    value,
    disabled,
    pydanticFormField,
}) => {
    const { formRowStyle } = useWithOrchestratorTheme(getCommonFormFieldStyles);
    const [selectedPrefix, setSelectedPrefix] = useState<string | undefined>();

    useEffect(() => {
        setSelectedPrefix(value);
    }, [value]);

    const usePrefix = selectedPrefix;
    const [subnet, netmask] = usePrefix?.split('/') ?? ['', ''];
    const router = useRouter();
    const { prefixlen } = router.query;

    const prefixMin = parseInt(prefixlen as string, 10);

    const { id } = pydanticFormField;

    const usedPrefixMin = getUsedPrefixMin(netmask, prefixMin, name);

    return (
        <EuiFormRow css={formRowStyle} id={id} fullWidth>
            <section className="ipblock-selector">
                <div id={id}>
                    {usePrefix && (
                        <SurfSplitPrefix
                            id={id}
                            name={name}
                            subnet={subnet}
                            prefixlen={parseInt(netmask, 10)}
                            prefixMin={usedPrefixMin}
                            onChange={(prefix: string) => {
                                if (!disabled) {
                                    onChange(prefix);
                                }
                            }}
                            selectedSubnet={usePrefix}
                        />
                    )}
                </div>
            </section>
        </EuiFormRow>
    );
};
