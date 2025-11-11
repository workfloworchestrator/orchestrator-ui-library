import { range } from 'lodash';
import type { PydanticFormField } from 'pydantic-forms';

import { Option } from '@orchestrator-ui/orchestrator-ui-components';

import { IpVersion } from '@/components/PydanticFormFields';

export const getUniformsProps = <Props>(
    pydanticFormField: PydanticFormField,
) => {
    const fieldSchema = pydanticFormField.schema;
    return (fieldSchema?.uniforms as Props) || ({} as Props);
};

export const detectIpVersion = (subnet: string): IpVersion => {
    return subnet.indexOf(':') === -1 ? IpVersion.IPv4 : IpVersion.IPv6;
};

export const getMinPrefixLength = (ipVersion: IpVersion) => {
    return ipVersion === IpVersion.IPv4 ? 12 : 32;
};

export const getMinimalSelectablePrefixLength = (
    ipVersion: IpVersion,
    prefixMin: number,
) => {
    const minPrefixLength = getMinPrefixLength(ipVersion);
    return minPrefixLength > prefixMin ? minPrefixLength : prefixMin;
};

export const getMaximalSelectablePrefixLength = (
    ipVersion: IpVersion,
    minimalSelectableLength: number,
) => {
    const iPv6MaximalSelectablePrefixLength = minimalSelectableLength + 12;
    return ipVersion === IpVersion.IPv4
        ? 32
        : iPv6MaximalSelectablePrefixLength;
};

export const getPrefixLengths = (
    minimalSelectablePrefixLength: number,
    maximalSelectablePrefixLength: number,
) => {
    return range(
        maximalSelectablePrefixLength - minimalSelectablePrefixLength + 1,
    ).map((x) => minimalSelectablePrefixLength + x);
};

export const toLengthOptions = (prefixLengths: number[]) => {
    return prefixLengths.map((prefixLength) => ({
        value: prefixLength,
        label: prefixLength.toString(),
    }));
};

export const findSelectedLength = (
    lengthOptions: Option<number>[],
    desiredPrefixlen: number | undefined,
) => {
    return lengthOptions.find((option) => option.value === desiredPrefixlen);
};

export const CUSTOMER_ID_FIELD = 'customer_id';
