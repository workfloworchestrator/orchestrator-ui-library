import {
    IpPrefix,
    ipamStates,
} from '@orchestrator-ui/orchestrator-ui-components';

import { IpPrefixSubscription, IpamState, LirPrefixFilter } from '@/types';

export const familyFullName = [
    'N/A',
    'N/A',
    'N/A',
    'N/A',
    'IPv4',
    'N/A',
    'IPv6',
];

export const filterIpPrefixSubscriptionsByStateOrRootPrefix = (
    rootPrefixFilters: LirPrefixFilter[],
    prefixStateFilters: LirPrefixFilter[],
    ipPrefixSubscriptions?: IpPrefixSubscription[],
) => {
    const filteredByStates = ipPrefixSubscriptions?.filter((item) =>
        prefixStateFilters.some(
            (filter) => item.state === ipamStates.indexOf(filter.name),
        ),
    );
    if (rootPrefixFilters.length === 0) {
        return filteredByStates ?? [];
    } else {
        return (
            filteredByStates?.filter((item) =>
                rootPrefixFilters.some((filter) => item.parent === filter.name),
            ) ?? []
        );
    }
};

export const getRootPrefixesFilters = (
    ipamFilters: IpPrefix[] | undefined,
): LirPrefixFilter[] => {
    return (
        ipamFilters?.map((ipPrefix) => ({
            name: ipPrefix.prefix,
            selected: true,
            count: 0,
        })) || [{ name: '', selected: false, count: 0 }]
    );
};

export const getPrefixStatesFromIpamStates = () =>
    ipamStates
        .filter((state) => state)
        .map((state) => ({
            name: state ?? '',
            selected: state === ipamStates[IpamState.ALLOCATED],
            count: 0,
        }));
