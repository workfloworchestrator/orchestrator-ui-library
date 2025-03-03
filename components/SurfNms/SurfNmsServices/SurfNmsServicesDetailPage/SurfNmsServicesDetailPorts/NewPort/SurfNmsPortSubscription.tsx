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
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsServiceStatusBadge,
    getNmsFieldValue,
    isPort,
} from '@/components';
import { SurfNmsServicesPortTabs } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsServicesPortTabs';
import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import { PATH_NMS_CUSTOMERS } from '@/constants-surf';
import {
    NmsPortSubscription,
    NmsPortType,
} from '@/rtk/endpoints/portsForService';
import { NmsServiceStatus } from '@/types';

// Todo incomplete en incorrect prop name
export type SurfNmsPortSubscriptionProps = {
    portSubscriptionData: NestedStructure<NmsPortType> & NmsPortSubscription;
};

// Todo this component represents a whole grey block
// A child component in here arranges the tabs with the ports
export const SurfNmsPortSubscription: FC<SurfNmsPortSubscriptionProps> = ({
    portSubscriptionData,
}) => {
    console.log('SurfNmsPortSubscription', { portSubscriptionData });

    const ports = portSubscriptionData.children.filter(
        (item) => item.type === 'port',
    );

    const { id, owner, portMode, vlanRange } = portSubscriptionData;

    ////////////////////////

    const t = useTranslations('nms.services.ports');
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    // const { title, id, children, subscription } = productBlock;
    // const customerName = subscription.customer?.shortcode;
    const fieldValues: RenderableFieldValue[] = [
        {
            field: t('owner'),
            value: <Link href={`${PATH_NMS_CUSTOMERS}/${owner}`}>{owner}</Link>,
        },
        { field: t('mode'), value: portMode },
        { field: t('vlanId'), value: vlanRange },
    ];
    return (
        <EuiFlexItem key={id}>
            <EuiPanel paddingSize="none" color={'subdued'} hasShadow={false}>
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
                                href={`${PATH_SUBSCRIPTIONS}/${'toDoNoSubscriptionIdInData'}`}
                            >
                                <EuiText>
                                    <h4>TodoTitle</h4>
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
                                        UUID={'toDoSubscriptionIdMissing'}
                                    />
                                </EuiFlexItem>
                            </EuiFlexGroup>
                        </EuiFlexItem>
                    </EuiFlexGroup>
                    <EuiSpacer size="m" />

                    {/* Todo: Table with Owner, Mode and VLAN ID */}
                    <SurfKeyValueProductBlockSection
                        fieldValues={fieldValues}
                    />
                </div>
                <EuiSpacer size="m" />

                {/* Todo: Tabs with tables with port details */}
                <SurfNmsServicesPortTabs ports={ports} />
            </EuiPanel>
        </EuiFlexItem>
    );

    // return (
    //     <div css={{ backgroundColor: 'hotpink' }}>
    //         <div>Owner: {portSubscriptionData.owner}</div>
    //         <SurfNmsServicesPortTabs ports={ports} />
    //     </div>
    // );
};
