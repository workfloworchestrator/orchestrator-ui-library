import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink } from '@elastic/eui';
import {
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoKeyValueTableDataType,
} from '@orchestrator-ui/orchestrator-ui-components';

export type WfoExternalLinksProps = {
    subscriptionDetail: SubscriptionDetail;
};

// Todo move hardcoded URLs to config object (env vars)
export const WfoExternalLinks: FC<WfoExternalLinksProps> = ({
    subscriptionDetail,
}) => {
    const t = useTranslations('subscriptions.detail');

    const grafanaPath = getGrafanaPath(subscriptionDetail);
    const grafanaKeyValue: WfoKeyValueTableDataType | null = grafanaPath
        ? {
              key: t('statistics'),
              value: (
                  <EuiLink
                      target="_blank"
                      href={`https://grafana.surf.net/${grafanaPath}`}
                  >
                      {t('goToGrafana')}
                  </EuiLink>
              ),
          }
        : null;

    const networkDashboardPath = getNetworkDashboardPath(subscriptionDetail);
    const networkDashboardKeyValue: WfoKeyValueTableDataType | null =
        networkDashboardPath
            ? {
                  key: t('networkdashboard'),
                  value: (
                      <EuiLink
                          target="_blank"
                          href={`https://netwerkdashboard.dev.automation.surf.net/${networkDashboardPath}`}
                      >
                          {t('goToNetworkdashboard')}
                      </EuiLink>
                  ),
              }
            : null;

    const keyValues: WfoKeyValueTableDataType[] = [
        ...(grafanaKeyValue ? [grafanaKeyValue] : []),
        ...(networkDashboardKeyValue ? [networkDashboardKeyValue] : []),
    ];

    return (
        <SubscriptionKeyValueBlock
            title={t('externalLinks')}
            keyValues={keyValues}
        />
    );
};

function getGrafanaPath(subscription: SubscriptionDetail) {
    let link = `d/v6yLvaQmk/surfnet8-subscription-id?orgId=1&refresh=30s&var-datasource=SURFnet-Subscriptions&var-measurement=NetworkMeasurements_bps_5min&var-subid=${subscription.subscriptionId}`;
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
            link = `d/000000020/?&var-Hostname=${nodeName}.dcn.surf.net`;
        }
        return link;
    }
    return null;
}

function getNetworkDashboardPath(subscription: SubscriptionDetail) {
    if (
        subscription.product.productType === 'Port' ||
        subscription.product.productType === 'LightPath' ||
        subscription.product.productType === 'IP' ||
        subscription.product.productType === 'L2VPN' ||
        subscription.product.productType === 'L3VPN' ||
        subscription.product.productType === 'Firewall'
    ) {
        return `subscription/${subscription.subscriptionId}`;
    }
    return null;
}
