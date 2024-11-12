import React from 'react';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    WfoActualWork,
    WfoCogFill,
    WfoCubeSolid,
    WfoFilterTab,
    WfoPlayCircle,
    WfoPort,
    WfoShare,
} from '@orchestrator-ui/orchestrator-ui-components';

export enum ServiceDetailTab {
    PORTS = 'ports',
    SERVICE_CONFIGURATION = 'service-configuration',
    GENERAL = 'general',
    WORKFLOWS = 'workflows',
    RELATED_SERVICES = 'related-services',
    PLANNED_WORK = 'planned-work',
}

export const serviceDetailTabs: WfoFilterTab<ServiceDetailTab>[] = [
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
        id: ServiceDetailTab.SERVICE_CONFIGURATION,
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
        id: ServiceDetailTab.GENERAL,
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
    },
];
