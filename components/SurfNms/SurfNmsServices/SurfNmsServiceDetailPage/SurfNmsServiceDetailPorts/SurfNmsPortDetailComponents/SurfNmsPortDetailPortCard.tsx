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
    PATH_SUBSCRIPTIONS,
    RenderableFieldValue,
    WfoFirstPartUUID,
    WfoPort,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsServiceStatusBadge,
} from '@/components';
import { PATH_NMS_CUSTOMERS } from '@/constants-surf';
import { NmsServiceStatus } from '@/types';

import { NmsNestedPortComponentType } from '../types';
import { SurfNmsServicePortTabs } from './SurfNmsPortDetailTabs';
import { NmsPortDetail } from './SurfNmsPortDetailTabs';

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
                <Link href={`${PATH_NMS_CUSTOMERS}/${abbreviation}`}>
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
                                height: theme.base * 4,
                                justifyContent: 'center',
                            }}
                        >
                            <Link
                                href={`${PATH_SUBSCRIPTIONS}/${portSubscriptionId}`}
                            >
                                <EuiText>
                                    <h4>{title}</h4>
                                </EuiText>
                            </Link>
                            <EuiFlexGroup alignItems="center" gutterSize="s">
                                <EuiFlexItem grow={false}>
                                    <SurfNmsServiceStatusBadge
                                        serviceStatus={
                                            NmsServiceStatus.NOT_AVAILABLE
                                        }
                                    />
                                </EuiFlexItem>
                                <EuiFlexItem
                                    css={{ paddingTop: theme.size.xxs }}
                                >
                                    <WfoFirstPartUUID
                                        UUID={portSubscriptionId}
                                    />
                                </EuiFlexItem>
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
