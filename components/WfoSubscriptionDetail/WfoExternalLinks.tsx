import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink } from '@elastic/eui';
import {
    SubscriptionKeyValueBlock,
    WfoKeyValueTableDataType,
} from '@orchestrator-ui/orchestrator-ui-components';

export const WfoExternalLinks = () => {
    const t = useTranslations('subscriptions.detail');

    // URLs are dynamic and need to contain the subscriptionId
    // https://grafana.surf.net/d/v6yLvaQmk/surfnet8-subscription-id?orgId=1&refresh=30s&var-datasource=SURFnet-Subscriptions&var-measurement=NetworkMeasurements_bps_5min&var-subid=470464fc-8310-484c-8d1f-cc96caa9a3e4
    // https://netwerkdashboard.dev.automation.surf.net/subscription/470464fc-8310-484c-8d1f-cc96caa9a3e4

    const keyValues: WfoKeyValueTableDataType[] = [
        {
            key: t('statistics'),
            value: (
                <EuiLink target="_blank" href={'http://nu.nl'}>
                    {t('goToGrafana')}
                </EuiLink>
            ),
        },
        {
            key: t('networkdashboard'),
            value: (
                <EuiLink target="_blank" href={'http://nu.nl'}>
                    {t('goToNetworkdashboard')}
                </EuiLink>
            ),
        },
    ];

    return (
        <SubscriptionKeyValueBlock
            title={t('externalLinks')}
            keyValues={keyValues}
        />
    );
};
