import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    EuiFlexGrid,
    EuiFlexItem,
    EuiLink,
    EuiLoadingSpinner,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoInSyncField,
    WfoLoading,
    WfoSubscriptionDetailGeneralConfiguration,
    WfoSubscriptionStatusBadge,
    WfoValueOnlyTable,
    WfoValueOnlyTableDataType,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ProductType,
    SurfNmsServiceStatusBadge,
    getGrafanaPath,
} from '@/components';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { SurfConfigContext } from '@/contexts';
import { useAddGnmiChassisDetails } from '@/hooks';
import { NmsChassisDetail, NmsServiceStatus } from '@/types';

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

    const chassisDetail: NmsChassisDetail = {
        description: chassisSubscription.description,
        subscriptionId: chassisSubscription.subscriptionId,
        status: chassisSubscription.status,
        insync: chassisSubscription.insync,
        note: chassisSubscription.note,
    };

    const { chassisDetailWithGnmiInfo, isGnmiFetching, isGnmiError } =
        useAddGnmiChassisDetails(chassisDetail, chassisName);

    const getGnmiNodeDetail = (gnmiKey: keyof NmsChassisDetail) => {
        return (
            (isGnmiFetching && !isGnmiError && <EuiLoadingSpinner />) ||
            (isGnmiError && (
                <SurfNmsServiceStatusBadge
                    serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
                />
            )) ||
            chassisDetailWithGnmiInfo[gnmiKey]
        );
    };

    const subscriptionDetailBlockData = [
        {
            key: tDetail('subscriptionDescription'),
            value: chassisDetailWithGnmiInfo.description,
        },
        {
            key: tDetail('subscriptionId'),
            value: (
                <Link
                    href={`${PATH_NMS_SERVICES}/${chassisDetailWithGnmiInfo.subscriptionId}`}
                >
                    {chassisDetailWithGnmiInfo.subscriptionId}
                </Link>
            ),
            textToCopy: chassisDetailWithGnmiInfo.subscriptionId,
        },
        {
            key: tDetail('status'),
            value: (
                <WfoSubscriptionStatusBadge
                    status={chassisDetailWithGnmiInfo.status}
                />
            ),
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
            value: getGnmiNodeDetail('chassisType'),
        },
        {
            key: t('ipv4Loopback'),
            value: getGnmiNodeDetail('ipv4Loopback'),
        },
        {
            key: t('softwareVersion'),
            value: getGnmiNodeDetail('softwareVersion'),
        },
        {
            key: tDetail('note'),
            value: chassisDetailWithGnmiInfo.note ?? '-',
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

    return isFetching ? (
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
