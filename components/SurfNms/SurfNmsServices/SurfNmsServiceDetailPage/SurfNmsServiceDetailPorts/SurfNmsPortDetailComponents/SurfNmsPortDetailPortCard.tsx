import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    EuiAvatar,
    EuiFlexGroup,
    EuiFlexItem,
    EuiPanel,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    RenderableFieldValue,
    WfoFirstPartUUID,
    WfoPort,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfRealTimeSpeed,
} from '@/components';
import { PATH_NMS_SERVICES, getCustomerDetailPath } from '@/constants-surf';

import { NmsNestedPortComponentType } from '../types';
import { NmsPortDetail, SurfNmsServicePortTabs } from './SurfNmsPortDetailTabs';
import { PortMetricKind, anyPortSupports } from './portTypeCapabilities';

export interface SurfNmsPortDetailPortCardProps {
    portSubscriptionId: string;
    title: string;
    vlanRange: string | null;
    abbreviation: string;
    portMode: string;
    type: NmsNestedPortComponentType.PORT_CARD;
    ports: NmsPortDetail[];
}

export const SurfNmsPortDetailPortCard = ({
    portSubscriptionId,
    title,
    vlanRange,
    abbreviation,
    portMode,
    ports,
}: SurfNmsPortDetailPortCardProps) => {
    const t = useTranslations('nms.services.ports');
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    const fieldValues: RenderableFieldValue[] = [
        {
            field: t('owner'),
            value: (
                <Link href={getCustomerDetailPath(abbreviation)}>
                    {abbreviation}
                </Link>
            ),
        },
        { field: t('mode'), value: portMode },
        { field: t('vlanId'), value: vlanRange },
    ];

    return (
        <EuiFlexItem
            key={portSubscriptionId}
            css={{
                width: '530px',
            }}
            grow={false}
        >
            <EuiPanel
                paddingSize="none"
                color="subdued"
                hasShadow={false}
                grow={false}
                css={{
                    border: `solid 1px ${theme.colors.lightShade}`,
                }}
            >
                <div
                    css={{
                        paddingInline: theme.size.l,
                        paddingTop: theme.size.l,
                    }}
                >
                    <EuiFlexGroup
                        alignItems={'center'}
                        justifyContent="spaceBetween"
                    >
                        <EuiAvatar
                            name="port"
                            type="space"
                            color={toSecondaryColor(theme.colors.primary)}
                            iconType={() => (
                                <WfoPort
                                    color={theme.colors.primaryText}
                                    width={theme.base * 3}
                                    height={theme.base * 3}
                                />
                            )}
                            size="xl"
                        />
                        <EuiFlexItem
                            css={{
                                height: theme.base * 3,
                                justifyContent: 'center',
                                gap: theme.size.xs,
                            }}
                        >
                            <Link
                                href={`${PATH_NMS_SERVICES}/${portSubscriptionId}`}
                            >
                                <EuiText>
                                    <h4>{title}</h4>
                                </EuiText>
                            </Link>
                            <EuiFlexGroup alignItems="center" gutterSize="m">
                                {anyPortSupports(
                                    ports,
                                    PortMetricKind.TRAFFIC,
                                ) && (
                                    <SurfRealTimeSpeed
                                        shouldShowPortTab={false}
                                        subscriptionId={portSubscriptionId}
                                        size="s"
                                    />
                                )}
                                <WfoFirstPartUUID UUID={portSubscriptionId} />
                            </EuiFlexGroup>
                        </EuiFlexItem>
                    </EuiFlexGroup>
                    <EuiSpacer size="m" />
                    <SurfKeyValueProductBlockSection
                        fieldValues={fieldValues}
                    />
                </div>
                <EuiSpacer size="m" />
                <SurfNmsServicePortTabs ports={ports} />
            </EuiPanel>
        </EuiFlexItem>
    );
};
