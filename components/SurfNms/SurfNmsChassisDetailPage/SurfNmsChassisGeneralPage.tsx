import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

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
    WfoSubscriptionDetailGeneralConfiguration,
    WfoSubscriptionDetailNoteEdit,
    WfoSubscriptionStatusBadge,
    WfoValueOnlyTable,
    WfoValueOnlyTableDataType,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ProductType, getGrafanaPath } from '@/components';
import { SurfConfigContext } from '@/contexts';

import { SurfNmsGnmiFieldsChassisDetail } from '../SurfNmsGnmiFields';

interface SurfNmsChassisGeneralPageProps {
    isFetching: boolean;
    chassisSubscription: SubscriptionDetail;
    chassisName: string;
    imsNodeId: string;
}

const GRAFANA_LINK_TITLE = 'Grafana';
const IMS_LINK_TITLE = 'IMS';

export const SurfNmsChassisGeneralPage = ({
    isFetching,
    chassisSubscription,
    imsNodeId,
    chassisName,
}: SurfNmsChassisGeneralPageProps) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('nms.chassis');
    const tDetail = useTranslations('nms.chassis.detail.general');

    const { grafanaBaseUrl, imsBaseUrl } = useContext(SurfConfigContext);

    const imsLink = `${imsBaseUrl}/form/${ProductType.NODE.toLowerCase()}/${imsNodeId}`;
    const grafanaLink = `${grafanaBaseUrl}/${getGrafanaPath(
        chassisSubscription,
    )}`;

    const { description, subscriptionId, status } = chassisSubscription;

    const subscriptionDetailBlockData = [
        {
            key: tDetail('subscriptionDescription'),
            value: description,
        },
        {
            key: tDetail('subscriptionId'),
            value: (
                <Link href={`${PATH_SUBSCRIPTIONS}/${subscriptionId}`}>
                    {subscriptionId}
                </Link>
            ),
            textToCopy: subscriptionId,
        },
        {
            key: tDetail('status'),
            value: <WfoSubscriptionStatusBadge status={status} />,
        },
        {
            key: tDetail('insync'),
            value: (
                <WfoInSyncField
                    subscriptionDetail={chassisSubscription}
                    isFetching={isFetching}
                />
            ),
        },
        {
            key: t('chassisType'),
            value: (
                <SurfNmsGnmiFieldsChassisDetail
                    chassisName={chassisName}
                    field="chassisType"
                />
            ),
        },
        {
            key: t('ipv4Loopback'),
            value: (
                <SurfNmsGnmiFieldsChassisDetail
                    chassisName={chassisName}
                    field="ipv4Loopback"
                />
            ),
        },
        {
            key: t('softwareVersion'),
            value: (
                <SurfNmsGnmiFieldsChassisDetail
                    chassisName={chassisName}
                    field="softwareVersion"
                />
            ),
        },
        {
            key: tDetail('note'),
            value: (
                <WfoSubscriptionDetailNoteEdit
                    subscriptionId={subscriptionId}
                    onlyShowOnHover={true}
                />
            ),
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
                    title={tDetail('blockTitleSubscriptionDetails')}
                    keyValues={subscriptionDetailBlockData}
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
                        {tDetail('externalLinks')}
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

    return (
        <EuiFlexGrid direction="row">
            {defaultConfiguration.map(({ id, node }) => (
                <EuiFlexItem key={id}>{node}</EuiFlexItem>
            ))}
        </EuiFlexGrid>
    );
};

export default SurfNmsChassisGeneralPage;
