import { useRouter } from 'next/router';

import { Customer } from '@orchestrator-ui/orchestrator-ui-components';

import { useGetWirelessCustomersQuery } from '@/rtk/endpoints/wirelessCustomers';
import { toSlug } from '@/utils';

/**
 * The customer whose slug is the `customerSlug` route segment.
 *
 * The URL carries a slug, not the shortcode ("uva-mns" for "UVA/MNS"), so the customer is found in
 * the list of wireless customers rather than queried by shortcode. That list is short and shared with
 * the customer picker, so this is usually a cache hit.
 */
export const useWirelessCustomerFromSlug = (): {
    customer?: Customer;
    isLoading: boolean;
} => {
    const router = useRouter();
    const { customerSlug } = router.query;
    const { data, isLoading } = useGetWirelessCustomersQuery();

    const customer = data?.find(
        ({ shortcode }) => toSlug(shortcode) === customerSlug,
    );
    return { customer, isLoading: !router.isReady || isLoading };
};
