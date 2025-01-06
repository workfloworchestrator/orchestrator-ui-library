import { SubscriptionDetail } from '@orchestrator-ui/orchestrator-ui-components';

import { getChassisNameFromSubscriptionDescription } from '@/components/SurfNms/utils';

export enum ProductType {
    PORT = 'Port',
    CORELINK = 'Corelink',
    LIGHTPATH = 'LightPath',
    IP = 'IP',
    L2VPN = 'L2VPN',
    L3VPN = 'L3VPN',
    FW = 'FW',
    NODE = 'Node',
    WIRELESS = 'Wireless',
}

export const getProductTypeFromString = (
    productTypeString: string,
): ProductType | null =>
    Object.values(ProductType).find(
        (type) => type.toLowerCase() === productTypeString.toLowerCase(),
    ) ?? null;

export const getGrafanaPath = (subscription: SubscriptionDetail) => {
    if (
        (subscription.product.productType === ProductType.PORT ||
            subscription.product.productType === ProductType.CORELINK ||
            subscription.product.productType === ProductType.LIGHTPATH ||
            subscription.product.productType === ProductType.IP ||
            subscription.product.productType === ProductType.L2VPN ||
            subscription.product.productType === ProductType.L3VPN ||
            subscription.product.productType === ProductType.FW ||
            subscription.product.productType === ProductType.NODE) &&
        subscription.product.tag !== 'MSC'
    ) {
        if (subscription.product.productType === ProductType.NODE) {
            const nodeName = getChassisNameFromSubscriptionDescription(
                subscription.description,
            );
            return `d/000000020/?&var-Hostname=${nodeName}.dcn.surf.net`;
        }
        return `d/v6yLvaQmk/surfnet8-subscription-id?orgId=1&refresh=30s&var-datasource=SURFnet-Subscriptions&var-measurement=NetworkMeasurements_bps_5min&var-subid=${subscription.subscriptionId}`;
    }
    return undefined;
};

export const getNetworkDashboardPath = (subscription: SubscriptionDetail) => {
    if (
        subscription.product.productType === ProductType.PORT ||
        subscription.product.productType === ProductType.LIGHTPATH ||
        subscription.product.productType === ProductType.IP ||
        subscription.product.productType === ProductType.L2VPN ||
        subscription.product.productType === ProductType.L3VPN ||
        subscription.product.productType === ProductType.FW ||
        subscription.product.productType === ProductType.WIRELESS
    ) {
        return `subscription/${subscription.subscriptionId}`;
    }
    return undefined;
};
