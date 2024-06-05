import { ipamStates } from '@orchestrator-ui/orchestrator-ui-components';

import { IpPrefixSubscription, LirPrefixFilter } from '@/types';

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
            ipPrefixSubscriptions?.filter((item) =>
                rootPrefixFilters.some((filter) => item.parent === filter.name),
            ) ?? []
        );
    }
};
