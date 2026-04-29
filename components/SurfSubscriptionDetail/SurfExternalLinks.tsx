import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink } from '@elastic/eui';
import {
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoKeyValueTableDataType,
    WfoSubscriptionDetailGeneralConfiguration,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getGrafanaPath, getNetworkDashboardPath } from '@/components';
import { useGetSurfConfig } from '@/contexts';

const getNsoDeviceId = (
    subscriptionDetail: SubscriptionDetail,
): string | null => {
    for (const block of subscriptionDetail.productBlockInstances) {
        const value = block.productBlockInstanceValues.find(
            (v) => v.field === 'nsoDeviceId',
        )?.value;
        if (value != null) return String(value);
    }
    return null;
};

export const getExternalLinksSectionConfig = (
    subscriptionDetail: SubscriptionDetail,
): WfoSubscriptionDetailGeneralConfiguration | null => {
    const nsoDeviceId = getNsoDeviceId(subscriptionDetail);
    const grafanaPath = getGrafanaPath(subscriptionDetail, nsoDeviceId);
    const networkDashboardPath = getNetworkDashboardPath(subscriptionDetail);

    if (!grafanaPath && !networkDashboardPath) {
        return null;
    }

    return {
        id: 'externalLinks',
        node: (
            <SurfExternalLinks
                grafanaPath={grafanaPath}
                networkDashboardPath={networkDashboardPath}
            />
        ),
    };
};

export type WfoExternalLinksProps = {
    grafanaPath?: string;
    networkDashboardPath?: string;
};

export const SurfExternalLinks: FC<WfoExternalLinksProps> = ({
    grafanaPath,
    networkDashboardPath,
}) => {
    const t = useTranslations('subscriptions.detail');
    const { grafanaBaseUrl, networkDashboardBaseUrl } = useGetSurfConfig();

    const grafanaKeyValue: WfoKeyValueTableDataType | null = grafanaPath
        ? {
              key: t('statistics'),
              value: (
                  <EuiLink
                      target="_blank"
                      href={`${grafanaBaseUrl}/${grafanaPath}`}
                  >
                      {t('goToGrafana')}
                  </EuiLink>
              ),
          }
        : null;

    const networkDashboardKeyValue: WfoKeyValueTableDataType | null =
        networkDashboardPath
            ? {
                  key: t('networkdashboard'),
                  value: (
                      <EuiLink
                          target="_blank"
                          href={`${networkDashboardBaseUrl}/${networkDashboardPath}`}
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

    if (!keyValues.length) {
        return null;
    }

    return (
        <SubscriptionKeyValueBlock
            title={t('externalLinks')}
            keyValues={keyValues}
        />
    );
};
