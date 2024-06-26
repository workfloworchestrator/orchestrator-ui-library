import { ipAddressToNumber } from '@/components';
import { NmsServicesResponse } from '@/rtk/endpoints/nmsServices';
import { IpPrefixSubscription, IpPrefixSubscriptionListItem } from '@/types';

export const mapGraphQlSubscriptionsResultToPageInfo = (
    subscriptions: NmsServicesResponse,
) => subscriptions.pageInfo;

export const mapApiLirPrefixResultToLirPrefixListItems = (
    ipPrefixSubscriptions: IpPrefixSubscription[],
): IpPrefixSubscriptionListItem[] =>
    ipPrefixSubscriptions.map((ipPrefixSubscription: IpPrefixSubscription) => {
        const {
            customer_id,
            subscription_id,
            prefix,
            description,
            state,
            parent,
            version,
            family,
            start_date,
            prefixlen,
        } = ipPrefixSubscription;

        return {
            colorColumn: state,
            customerId: customer_id,
            subscriptionId: subscription_id,
            prefix: {
                ipAdressAsInteger: ipAddressToNumber(prefix),
                ipAdressAsString: prefix,
            },
            description,
            state,
            parent: {
                ipAdressAsInteger: ipAddressToNumber(parent),
                ipAdressAsString: parent,
            },
            version,
            family,
            prefixLen: prefixlen,
            startDate: start_date,
        };
    }) ?? [];
