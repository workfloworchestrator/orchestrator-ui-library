import { useGetSubscriptionDetailQuery } from '@orchestrator-ui/orchestrator-ui-components';

import {
    subscriptionHasTaggedPortModeInstanceValue,
    subscriptionHasTaggedProduct,
} from '../utils';

export const useIsTaggedPort = (
    subscriptionId: string,
): [boolean, boolean, boolean] => {
    const { data, isFetching, isError } = useGetSubscriptionDetailQuery(
        { subscriptionId },
        { skip: !subscriptionId },
    );
    const subscriptionDetail = data?.subscription;

    // The ports portMode is tagged (with a vlan) when:
    // - The subscription contains a productBlockInstance with a productBlockInstanceValue with  the property port_mode and
    // its value is 'tagged': subscriptionHasTaggedProduct: subscriptionHasPortModeInstanceValue
    // - The subscriptions product tag is MSC, MSCNL or IRBSP: subscriptionHasTaggedProduct

    const portIsTagged = subscriptionDetail
        ? subscriptionHasTaggedPortModeInstanceValue(subscriptionDetail) ||
          subscriptionHasTaggedProduct(subscriptionDetail)
        : false;

    return [isFetching, portIsTagged, isError];
};
