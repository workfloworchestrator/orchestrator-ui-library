import React, { FC, useEffect, useState } from 'react';
import ReactSelect, { SingleValue } from 'react-select';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiSpacer, EuiTitle } from '@elastic/eui';
import { Option } from '@orchestrator-ui/orchestrator-ui-components';
import {
    getWfoReactSelectStyles,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    IP_SUB_PREFIX_FORM_NAME,
    getMinOptionPrefixLength,
    getUsedPrefixMin,
} from '@/components/PydanticFormFields';
import {
    detectIpVersion,
    findSelectedLength,
    getMaximalSelectablePrefixLength,
    getMinimalSelectablePrefixLength,
    getPrefixLengths,
    toLengthOptions,
} from '@/components/PydanticFormFields/Fields/helper';
import { useFreeSubnetsQuery, useSubnetsQuery } from '@/rtk/endpoints/ipam';

interface SurfSplitPrefixProps {
    id: string;
    formName: string;
    onChange: (value: string) => void;
    selectedDesiredPrefix?: string;
    defaultValue?: string;
}

export const SurfSplitPrefix: FC<SurfSplitPrefixProps> = ({
    id,
    formName,
    onChange,
    selectedDesiredPrefix,
    defaultValue,
}) => {
    const router = useRouter();
    const t = useTranslations('pydanticForms.splitPrefix');
    const { prefixlen: prefixLenFromQueryString } = router.query;
    const [subnet, prefixLenFromSplit] = selectedDesiredPrefix?.split('/') ?? [
        '',
        '',
    ];
    const [defaultSubnet, defaultPrefixLenFromSplit] = defaultValue?.split(
        '/',
    ) ?? ['', ''];
    const formattedprefixLenFromSplit = parseInt(prefixLenFromSplit, 10);
    const prefixMin = getUsedPrefixMin(
        formattedprefixLenFromSplit,
        formattedprefixLenFromSplit ?? prefixLenFromQueryString,
        formName,
        defaultPrefixLenFromSplit,
    );
    const defaultPrefixMin = getMinOptionPrefixLength(
        defaultPrefixLenFromSplit,
        formName,
    );
    const defaultFormattedprefixLenFromSplit = parseInt(
        defaultPrefixLenFromSplit,
        10,
    );

    const [subnets, setSubnets] = useState<string[]>([]);
    const [desiredPrefixlen, setDesiredPrefixlen] = useState<number>();
    // Sub prefixes can be split from a parent that already has allocations, so those need the (slower) free_subnets
    // endpoint. Subnets of the selected free LIR prefix are free and the faster subnets endpoint can be used.
    const useFreeSubnets = formName === IP_SUB_PREFIX_FORM_NAME;
    const queryArgs = {
        subnet: defaultSubnet,
        netmask: defaultFormattedprefixLenFromSplit,
        prefixLen: desiredPrefixlen,
    };
    const freeSubnetsQuery = useFreeSubnetsQuery(queryArgs, {
        skip: !desiredPrefixlen || !useFreeSubnets,
        refetchOnMountOrArgChange: true,
    });
    const subnetsQuery = useSubnetsQuery(queryArgs, {
        skip: !desiredPrefixlen || useFreeSubnets,
    });
    const data = useFreeSubnets
        ? freeSubnetsQuery.data
        : subnetsQuery.data?.subnets;
    const isFetching = useFreeSubnets
        ? freeSubnetsQuery.isFetching
        : subnetsQuery.isFetching;

    useEffect(() => {
        if (!desiredPrefixlen) {
            setDesiredPrefixlen(prefixMin);
            return;
        }
        if (isFetching) {
            setSubnets([]);
        }
        if (data) {
            const filteredSubnets = data.filter(
                (x: string) =>
                    parseInt(x.split('/')[1], 10) === desiredPrefixlen,
            );
            setSubnets(filteredSubnets);
            setDesiredPrefixlen(desiredPrefixlen);
        }
    }, [data, desiredPrefixlen, isFetching, prefixMin]);

    const changePrefixLength = (e: SingleValue<Option<number>>) => {
        const desiredPrefixlen = e?.value;
        setDesiredPrefixlen(desiredPrefixlen);
    };

    const selectSubnet = (e: SingleValue<Option>) => {
        onChange(e?.value ?? '');
    };

    // IPv4 subnet size should be between /32 and /12
    // IPv6 subnet size should be between /128 and /32
    const ipVersion = detectIpVersion(subnet);
    const minimalSelectablePrefixLength = getMinimalSelectablePrefixLength(
        ipVersion,
        defaultPrefixMin,
    );
    const maximalSelectablePrefixLength = getMaximalSelectablePrefixLength(
        ipVersion,
        minimalSelectablePrefixLength,
    );
    const prefixLengths = getPrefixLengths(
        minimalSelectablePrefixLength,
        maximalSelectablePrefixLength,
    );
    const lengthOptions = toLengthOptions(prefixLengths);
    const selectedLength = findSelectedLength(lengthOptions, desiredPrefixlen);

    const desiredPrefixOptions = subnets.map((sn) => ({
        label: sn,
        value: sn,
    }));

    const selectedDesiredPrefixOption = desiredPrefixOptions.find(
        (option) => option.value === selectedDesiredPrefix,
    );

    const { reactSelectInnerComponentStyles } = useWithOrchestratorTheme(
        getWfoReactSelectStyles,
    );

    return (
        <section>
            <EuiTitle size="xs">
                <h3>
                    Selected prefix: {subnet}/{formattedprefixLenFromSplit}
                </h3>
            </EuiTitle>
            <EuiSpacer size="s" />
            <div>Desired netmask of the new subnet:</div>
            <ReactSelect
                id={`${id}.desired-netmask`}
                name={`${formName}.desired-netmask`}
                onChange={changePrefixLength}
                options={lengthOptions}
                value={selectedLength}
                styles={reactSelectInnerComponentStyles}
            />
            <div>
                <div>Desired prefix:</div>
                <ReactSelect
                    isDisabled={isFetching}
                    isLoading={isFetching}
                    id={`${id}.desired-prefix`}
                    name={`${formName}.desired-prefix`}
                    options={desiredPrefixOptions}
                    onChange={selectSubnet}
                    value={selectedDesiredPrefixOption}
                    placeholder={
                        isFetching ? t('loadingPrefixes') : t('selectPrefix')
                    }
                    styles={reactSelectInnerComponentStyles}
                />
            </div>
        </section>
    );
};
