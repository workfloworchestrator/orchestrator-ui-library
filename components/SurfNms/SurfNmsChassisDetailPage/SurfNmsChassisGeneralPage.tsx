import React, { useContext } from 'react';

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

import { ProductType, getGrafanaPath } from '@/components';
import { SurfConfigContext } from '@/contexts';

interface SurfNmsChassisGeneralPageProps {
    isLoading: boolean;
    isFetching: boolean;
    chassisDetail: SubscriptionDetail;
    imsNodeId: string;
}

const GRAFANA_LINK_TITLE = 'Grafana';
const IMS_LINK_TITLE = 'IMS';

export const SurfNmsChassisGeneralPage = ({
    isLoading,
    isFetching,
    chassisDetail,
    imsNodeId,
}: SurfNmsChassisGeneralPageProps) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('nms.chassis.detail.general');
    const router = useRouter();
    const { grafanaBaseUrl, imsBaseUrl } = useContext(SurfConfigContext);
    const imsLink = `${imsBaseUrl}/form/${ProductType.NODE.toLowerCase()}/${imsNodeId}`;
    const grafanaLink = `${grafanaBaseUrl}/${getGrafanaPath(chassisDetail)}`;

    const handleClickSubscriptionId = (subscriptionId: string) =>
        router.push(`${PATH_SUBSCRIPTIONS}/${subscriptionId}`);

    const { description, subscriptionId, note, status } = chassisDetail;

    const getSubscriptionDetailBlockData = (): WfoKeyValueTableDataType[] => [
        {
            key: t('subscriptionDescription'),
            value: description,
        },
        {
            key: t('subscriptionId'),
            value: (
                <EuiLink
                    onClick={() => handleClickSubscriptionId(subscriptionId)}
                >
                    {subscriptionId}
                </EuiLink>
            ),
            textToCopy: subscriptionId,
        },
        {
            key: t('status'),
            value: <WfoSubscriptionStatusBadge status={status} />,
        },
        {
            key: t('insync'),
            value: (
                <WfoInSyncField
                    subscriptionDetail={chassisDetail}
                    isFetching={isFetching}
                />
            ),
        },
        {
            key: t('model'),
            value: 'Example model',
        },
        {
            key: t('loopbackAddress'),
            value: 'Example loopback address',
        },
        {
            key: t('swLoad'),
            value: 'Example swLoad',
        },
        {
            key: t('note'),
            value: note ?? '-',
        },
    ];

    const getExternalLinks = (): WfoValueOnlyTableDataType[] => {
        return [
            {
                value: (
                    <EuiLink href={grafanaLink} target="_blank">
                        {GRAFANA_LINK_TITLE}
                    </EuiLink>
                ),
            },
            {
                value: (
                    <EuiLink href={imsLink} target="_blank">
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
