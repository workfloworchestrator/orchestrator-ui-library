import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    EuiFlexGrid,
    EuiFlexItem,
    EuiLink,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoInSyncField,
    WfoKeyValueTableDataType,
    WfoLoading,
    WfoSubscriptionDetailGeneralConfiguration,
    WfoSubscriptionStatusBadge,
    WfoValueOnlyTable,
    WfoValueOnlyTableDataType,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsChassisDetail } from '@/types';

interface SurfNmsChassisGeneralPageProps {
    isLoading: boolean;
    chassisDetail: NmsChassisDetail;
    subscriptionDetail: SubscriptionDetail;
}

const GRAFANA_LINK_TITLE = 'Grafana';
const IMS_LINK_TITLE = 'IMS';

export const SurfNmsChassisGeneralPage = ({
    isLoading,
    chassisDetail,
    subscriptionDetail,
}: SurfNmsChassisGeneralPageProps) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('nms.chassis.detail.general');
    const router = useRouter();
    const handleClickSubscriptionId = (subscriptionId: string) =>
        router.push(`${PATH_SUBSCRIPTIONS}/${subscriptionId}`);

    const getSubscriptionDetailBlockData = (): WfoKeyValueTableDataType[] => [
        {
            key: t('productType'),
            value: chassisDetail.productType,
            textToCopy: chassisDetail.productType,
        },
        {
            key: t('subscriptionDescription'),
            value: subscriptionDetail.description,
        },
        {
            key: t('subscriptionId'),
            value: (
                <EuiLink
                    onClick={() =>
                        handleClickSubscriptionId(
                            subscriptionDetail.subscriptionId,
                        )
                    }
                >
                    {subscriptionDetail.subscriptionId}
                </EuiLink>
            ),
            textToCopy: subscriptionDetail.subscriptionId,
        },
        {
            key: t('owner'),
            value: subscriptionDetail.description,
        },
        {
            key: t('status'),
            value: (
                <WfoSubscriptionStatusBadge
                    status={subscriptionDetail.status}
                />
            ),
        },
        {
            key: t('insync'),
            value: <WfoInSyncField subscriptionDetail={subscriptionDetail} />,
        },
        {
            key: t('model'),
            value: chassisDetail.model,
        },
        {
            key: t('loopbackAddress'),
            value: chassisDetail.loopbackAddress,
        },
        {
            key: t('swLoad'),
            value: chassisDetail.swLoad,
        },
        {
            key: t('note'),
            value: (subscriptionDetail && subscriptionDetail.note) || '-',
        },
    ];

    const getExternalLinks = (): WfoValueOnlyTableDataType[] => {
        return [
            {
                value: (
                    <EuiLink href={chassisDetail.grafanaLink} target="_blank">
                        {GRAFANA_LINK_TITLE}
                    </EuiLink>
                ),
            },
            {
                value: (
                    <EuiLink href={chassisDetail.imsLink} target="_blank">
                        {IMS_LINK_TITLE}
                    </EuiLink>
                ),
            },
        ];
    };

    const defaultConfiguration: WfoSubscriptionDetailGeneralConfiguration[] = [
        {
            id: 'blockTitleSubscriptionDetails',
            node: (
                <SubscriptionKeyValueBlock
                    title={t('blockTitleSubscriptionDetails')}
                    keyValues={getSubscriptionDetailBlockData()}
                />
            ),
        },
        {
            id: 'externalLinks',
            node: (
                <>
                    <EuiText
                        grow={false}
                        css={{ fontWeight: theme.font.weight.semiBold }}
                    >
                        {t('externalLinks')}
                    </EuiText>
                    <EuiSpacer size={'m'} />
                    <WfoValueOnlyTable
                        values={getExternalLinks()}
                        showCopyToClipboardIcon={true}
                    />
                </>
            ),
        },
    ];

    return isLoading ? (
        <WfoLoading />
    ) : (
        <EuiFlexGrid direction="row">
            {defaultConfiguration.map(({ id, node }) => (
                <EuiFlexItem key={id}>{node}</EuiFlexItem>
            ))}
        </EuiFlexGrid>
    );
};

export default SurfNmsChassisGeneralPage;
