import { SubscriptionDetail } from '@orchestrator-ui/orchestrator-ui-components';

export const getGrafanaPath = (subscription: SubscriptionDetail) => {
    if (
        (subscription.product.productType === 'Port' ||
            subscription.product.productType === 'LightPath' ||
            subscription.product.productType === 'IP' ||
            subscription.product.productType === 'L2VPN' ||
            subscription.product.productType === 'L3VPN' ||
            subscription.product.productType === 'Firewall' ||
            subscription.product.productType === 'Node') &&
        subscription.product.tag !== 'MSC'
    ) {
        if (subscription.product.productType === 'Node') {
            const nodeName = subscription.description.split(' ').slice(-1);
            return `d/000000020/?&var-Hostname=${nodeName}.dcn.surf.net`;
        }
        return `d/v6yLvaQmk/surfnet8-subscription-id?orgId=1&refresh=30s&var-datasource=SURFnet-Subscriptions&var-measurement=NetworkMeasurements_bps_5min&var-subid=${subscription.subscriptionId}`;
    }
    return null;
};
