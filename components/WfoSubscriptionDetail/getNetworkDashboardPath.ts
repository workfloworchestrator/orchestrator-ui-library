import { SubscriptionDetail } from '@orchestrator-ui/orchestrator-ui-components';

export const getNetworkDashboardPath = (subscription: SubscriptionDetail) => {
    if (
        subscription.product.productType === 'Port' ||
        subscription.product.productType === 'LightPath' ||
        subscription.product.productType === 'IP' ||
        subscription.product.productType === 'L2VPN' ||
        subscription.product.productType === 'L3VPN' ||
        subscription.product.productType === 'Firewall' ||
        subscription.product.productType === 'Wireless'
    ) {
        return `subscription/${subscription.subscriptionId}`;
    }
    return null;
};
