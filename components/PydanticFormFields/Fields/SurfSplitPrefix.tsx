import React, { FC, useEffect, useState } from 'react';
import ReactSelect, { SingleValue } from 'react-select';

import { range } from 'lodash';

import { EuiFlexItem, EuiSpacer, EuiTitle } from '@elastic/eui';
import { splitPrefixStyling } from '@orchestrator-ui/orchestrator-ui-components';
import { Option } from '@orchestrator-ui/orchestrator-ui-components';

import { useFreeSubnetsQuery } from '@/rtk/endpoints/ipam';

interface SurfSplitPrefixProps {
    id: string;
    name: string;
    subnet: string;
    prefixlen: number;
    prefixMin: number;
    onChange: (value: string) => void;
    selectedSubnet?: string;
}

export const SurfSplitPrefix: FC<SurfSplitPrefixProps> = ({
    id,
    name,
    subnet,
    prefixlen,
    prefixMin,
    onChange,
    selectedSubnet,
}) => {
    const [subnets, setSubnets] = useState<string[]>([]);
    const [desiredPrefixlen, setDesiredPrefixlen] = useState<number>(prefixMin);
    const { data, isFetching } = useFreeSubnetsQuery({
        subnet,
        netmask: prefixlen,
        prefixLen: desiredPrefixlen,
    });

    useEffect(() => {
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
    }, [data, desiredPrefixlen, isFetching]);

    const changePrefixLength = (e: SingleValue<Option<number>>) => {
        const desiredPrefixlen = e?.value;
        if (desiredPrefixlen) {
            setDesiredPrefixlen(desiredPrefixlen);
        }
    };

    const selectSubnet = (e: SingleValue<Option>) => {
        onChange(e?.value ?? '');
    };

    // IPv4 subnet size should be between /32 and /12
    // IPv6 subnet size should be between /128 and /32
    const version = subnet.indexOf(':') === -1 ? 4 : 6;
    const minPrefixLength = version === 4 ? 12 : 32;
    const minimalSelectablePrefixLength =
        minPrefixLength > prefixMin ? minPrefixLength : prefixMin;
    const maximalSelectablePrefixLength =
        version === 4 ? 32 : minimalSelectablePrefixLength + 12;

    const prefixlengths = range(
        maximalSelectablePrefixLength - minimalSelectablePrefixLength + 1,
    ).map((x) => minimalSelectablePrefixLength + x);

    const length_options: Option<number>[] = prefixlengths.map((pl) => ({
        value: pl,
        label: pl.toString(),
    }));
    const length_value = length_options.find(
        (option) => option.value === desiredPrefixlen,
    );

    const prefix_options = subnets.map((sn) => ({
        label: sn,
        value: sn,
    }));

    const prefix_value = prefix_options.find(
        (option) => option.value === selectedSubnet,
    );

    return (
        <EuiFlexItem css={splitPrefixStyling}>
            <section>
                <EuiTitle size="xs">
                    <h3>
                        Selected prefix: {subnet}/{prefixlen}
                    </h3>
                </EuiTitle>
                <EuiSpacer size="s" />
                <div>Desired netmask of the new subnet:</div>
                <ReactSelect
                    id={`${id}.desired-netmask`}
                    name={`${name}.desired-netmask`}
                    onChange={changePrefixLength}
                    options={length_options}
                    value={length_value}
                />
                <div>
                    <div>Desired prefix:</div>
                    <ReactSelect
                        isDisabled={isFetching}
                        isLoading={isFetching}
                        id={`${id}.desired-prefix`}
                        name={`${name}.desired-prefix`}
                        options={prefix_options}
                        onChange={selectSubnet}
                        value={prefix_value}
                    />
                </div>
            </section>
        </EuiFlexItem>
    );
};
