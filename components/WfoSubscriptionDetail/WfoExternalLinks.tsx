import React, { FC, useContext } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink } from '@elastic/eui';
import {
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoKeyValueTableDataType,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getGrafanaPath, getNetworkDashboardPath } from '@/components';
import { SurfConfigContext } from '@/contexts/SurfConfigContext';

export type WfoExternalLinksProps = {
    subscriptionDetail: SubscriptionDetail;
};

export const WfoExternalLinks: FC<WfoExternalLinksProps> = ({
    subscriptionDetail,
}) => {
    const t = useTranslations('subscriptions.detail');
    const { grafanaBaseUrl, networkDashboardBaseUrl } =
        useContext(SurfConfigContext);

    const grafanaPath = getGrafanaPath(subscriptionDetail);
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

    const networkDashboardPath = getNetworkDashboardPath(subscriptionDetail);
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

    return (
        <SubscriptionKeyValueBlock
            title={t('externalLinks')}
            keyValues={keyValues}
        />
    );
};
