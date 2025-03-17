import React, { FC } from 'react';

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
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsServiceStatusBadge,
    SurfNmsServicesPortTabs,
    getNmsFieldValue,
    isPort,
} from '@/components';
import { getSurfNmsServicesPortStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/styles';
import { PATH_NMS_CUSTOMERS } from '@/constants-surf';
import { NmsServiceProductBlock, NmsServiceStatus } from '@/types';

interface SurfNmsServicePortProps {
    productBlock: NmsServiceProductBlock;
}

// Todo: Deprecated, replaced with SurfNmsServicesPortSubscription
export const SurfNmsServicesPort: FC<SurfNmsServicePortProps> = ({
    productBlock,
}) => {
    const t = useTranslations('nms.services.ports');
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const { portGeneralInfoStyles, nmsServicesPortStyles } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);
    const { title, children, subscription } = productBlock;
    const customerName = subscription.customer?.shortcode;
    const fieldValues: RenderableFieldValue[] = [
        {
            field: t('owner'),
            value: (
                <Link href={`${PATH_NMS_CUSTOMERS}/${customerName}`}>
                    {customerName}
                </Link>
            ),
        },
        { field: t('mode'), value: getNmsFieldValue(productBlock, 'portMode') },
        { field: t('vlanId'), value: productBlock.vlanId ?? '-' },
    ];

    const SurfNmsPortGeneralInfo = () => {
        return (
            <div css={portGeneralInfoStyles}>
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
                            href={`${PATH_SUBSCRIPTIONS}/${productBlock.subscription.subscriptionId}`}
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
                            <EuiFlexItem css={{ paddingTop: theme.size.xxs }}>
                                <WfoFirstPartUUID
                                    UUID={
                                        productBlock.subscription.subscriptionId
                                    }
                                />
                            </EuiFlexItem>
                        </EuiFlexGroup>
                    </EuiFlexItem>
                </EuiFlexGroup>
                <EuiSpacer size="m" />
                <SurfKeyValueProductBlockSection fieldValues={fieldValues} />
            </div>
        );
    };

    return (
        <EuiPanel
            hasBorder={false}
            paddingSize="none"
            color={'subdued'}
            hasShadow={false}
            css={nmsServicesPortStyles}
        >
            <SurfNmsPortGeneralInfo />
            <SurfNmsServicesPortTabs
                productBlocks={isPort(productBlock) ? [productBlock] : children}
            />
        </EuiPanel>
    );
};
