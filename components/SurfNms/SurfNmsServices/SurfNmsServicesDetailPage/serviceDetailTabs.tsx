import React from 'react';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    WfoActualWork,
    WfoCogFill,
    WfoCubeSolid,
    WfoFilterTab,
    WfoPort,
    WfoShare,
} from '@orchestrator-ui/orchestrator-ui-components';

export enum ServiceDetailTab {
    SERVICE_CONFIGURATION_TAB = 'service-configuration',
    GENERAL_TAB = 'general',
    RELATED_SERVICES_TAB = 'related-services',
    PLANNED_WORK = 'planned-work',
    PORTS = 'ports',
}

export const serviceDetailTabs: WfoFilterTab<ServiceDetailTab>[] = [
    {
        id: ServiceDetailTab.SERVICE_CONFIGURATION_TAB,
        translationKey: 'serviceConfiguration',
        prepend: (
            <EuiFlexGroup justifyContent={'center'}>
                <EuiFlexItem>
                    <WfoCogFill width="16" height="16" color="currentColor" />
                </EuiFlexItem>
            </EuiFlexGroup>
        ),
    },
    {
        id: ServiceDetailTab.GENERAL_TAB,
        translationKey: 'general',
        prepend: (
            <EuiFlexGroup justifyContent={'center'}>
                <EuiFlexItem>
                    <WfoCubeSolid width="18" height="18" color="currentColor" />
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
    },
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
        id: ServiceDetailTab.RELATED_SERVICES_TAB,
        translationKey: 'relatedServices',
        prepend: (
            <EuiFlexGroup justifyContent={'center'}>
                <EuiFlexItem>
                    <WfoShare width="16" height="16" color="currentColor" />
                </EuiFlexItem>
            </EuiFlexGroup>
        ),
    },
];
