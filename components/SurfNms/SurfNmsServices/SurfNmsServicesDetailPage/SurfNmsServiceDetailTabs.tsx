import React, { FC } from 'react';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiNotificationBadge,
    EuiText,
} from '@elastic/eui';
import {
    WfoActualWork,
    WfoCogFill,
    WfoCubeSolid,
    WfoFilterTab,
    WfoFilterTabs,
    WfoPlayCircle,
    WfoPort,
    WfoShare,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

export enum ServiceDetailTab {
    PORTS = 'ports',
    PORTS_BETA = 'ports-beta',
    SERVICE_CONFIGURATION = 'service-configuration',
    GENERAL = 'general',
    WORKFLOWS = 'workflows',
    RELATED_SERVICES = 'related-services',
    PLANNED_WORK = 'planned-work',
}
interface NmsServiceDetailTabsProps {
    plannedWorkCount: number;
    activeTab: string;
    hiddenTabs: ServiceDetailTab[];
    onChangeTab: (id: ServiceDetailTab) => void;
}

export const SurfNmsServiceDetailTabs: FC<NmsServiceDetailTabsProps> = ({
    plannedWorkCount,
    activeTab,
    hiddenTabs,
    onChangeTab,
}) => {
    const { theme } = useOrchestratorTheme();

    const tabs: WfoFilterTab<ServiceDetailTab>[] = [
        {
            id: ServiceDetailTab.PORTS,
            translationKey: 'ports',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoPort width="24" height="24" color="currentColor" />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.PORTS_BETA,
            translationKey: 'ports',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoPort width="24" height="24" color="currentColor" />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
            append: <EuiText size="xs">(Beta)</EuiText>,
        },
        {
            id: ServiceDetailTab.SERVICE_CONFIGURATION,
            translationKey: 'serviceConfiguration',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoCogFill
                            width="16"
                            height="16"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.GENERAL,
            translationKey: 'general',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoCubeSolid
                            width="18"
                            height="18"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.WORKFLOWS,
            translationKey: 'workflows',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoPlayCircle
                            width="18"
                            height="18"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.RELATED_SERVICES,
            translationKey: 'relatedServices',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoShare width="16" height="16" color="currentColor" />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.PLANNED_WORK,
            translationKey: 'plannedWork',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoActualWork
                            width="18"
                            height="18"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
            append: plannedWorkCount > 0 && (
                <EuiNotificationBadge
                    css={{
                        marginLeft: theme.size.xxs,
                        marginBottom: theme.size.xxs,
                        backgroundColor: theme.colors.danger,
                        borderRadius: theme.size.s,
                    }}
                >
                    {plannedWorkCount}
                </EuiNotificationBadge>
            ),
        },
    ];

    const filteredTabs = tabs.filter((tab) => !hiddenTabs.includes(tab.id));

    const selectedTab =
        filteredTabs.find(({ id }) => id === activeTab)?.id ||
        filteredTabs[0].id;

    return (
        <WfoFilterTabs
            tabs={filteredTabs}
            selectedTab={selectedTab}
            translationNamespace="nms.services.tabs"
            onChangeTab={onChangeTab}
        />
    );
};
