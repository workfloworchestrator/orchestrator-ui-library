import React, { FC, useContext } from 'react';

import { useRouter } from 'next/router';

import { EuiSideNavItemType } from '@elastic/eui';
import {
    Environment,
    OrchestratorConfigContext,
    WfoMenuItemLink,
    WfoPageTemplate,
    WfoPageTemplateProps,
    menuItemIsAllowed,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';
import {
    IP_PREFIXES,
    ISSUE_LIST,
    ORCHESTRATOR_V1,
    ORCHESTRATOR_V1_TICKETS,
    PATH_LIR_PREFIXES,
    PATH_NMS,
    PATH_NMS_CHASSIS,
    PATH_NMS_CUSTOMERS,
    PATH_NMS_SERVICES,
    PATH_SERVICE_TICKETS,
} from '@/constants-surf';

const urlPolicyMap = new Map<string, PolicyResourceSurf>([
    [ORCHESTRATOR_V1_TICKETS, PolicyResourceSurf.SERVICE_TICKETS],
    [PATH_SERVICE_TICKETS, PolicyResourceSurf.SERVICE_TICKETS],
    [PATH_NMS, PolicyResourceSurf.NMS],
    [IP_PREFIXES, PolicyResourceSurf.LIR_PREFIXES],
]);

export const SurfPageTemplate: FC<WfoPageTemplateProps> = (props) => {
    const router = useRouter();
    const { environmentName } = useContext(OrchestratorConfigContext);
    const { isAllowed } = usePolicy();

    // Navigate to service tickets v1 if the environment is production
    const getServiceTicketMenuItems = (
        envName: Environment | string,
    ): EuiSideNavItemType<object>[] => {
        if (envName === Environment.PRODUCTION) {
            return [
                {
                    name: 'Service Tickets V1',
                    id: '8',
                    isSelected: router.pathname === ORCHESTRATOR_V1_TICKETS,
                    href: ORCHESTRATOR_V1_TICKETS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={ORCHESTRATOR_V1_TICKETS}
                            translationString="Service Tickets"
                            isSelected={
                                router.pathname === ORCHESTRATOR_V1_TICKETS
                            }
                        />
                    ),
                },
            ];
        } else {
            return [
                {
                    name: 'Service Tickets',
                    id: '8',
                    isSelected: router.pathname === PATH_SERVICE_TICKETS,
                    href: PATH_SERVICE_TICKETS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_SERVICE_TICKETS}
                            translationString="Service Tickets"
                            isSelected={
                                router.pathname === PATH_SERVICE_TICKETS
                            }
                        />
                    ),
                },
            ];
        }
    };

    const getMenuItems = (
        defaultMenuItems: EuiSideNavItemType<object>[],
    ): EuiSideNavItemType<object>[] =>
        [
            ...defaultMenuItems,
            ...getServiceTicketMenuItems(environmentName),
            {
                name: 'NMS',
                id: '9',
                isSelected:
                    router.pathname.substring(0, PATH_NMS.length) === PATH_NMS,
                href: PATH_NMS,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_NMS_CHASSIS}
                        translationString="NMS"
                        isSelected={
                            router.pathname.substring(0, PATH_NMS.length) ===
                            PATH_NMS
                        }
                    />
                ),
                items: [
                    {
                        name: 'Chassis',
                        id: '9.1',
                        href: PATH_NMS_CHASSIS,
                        renderItem: () => (
                            <WfoMenuItemLink
                                path={PATH_NMS_CHASSIS}
                                translationString="Chassis"
                                isSelected={
                                    router.pathname === PATH_NMS_CHASSIS
                                }
                                isSubItem={true}
                            />
                        ),
                    },
                    {
                        name: 'Services',
                        id: '9.2',
                        isSelected: router.pathname === PATH_NMS_SERVICES,
                        href: PATH_NMS_SERVICES,
                        renderItem: () => (
                            <WfoMenuItemLink
                                path={PATH_NMS_SERVICES}
                                translationString="Services"
                                isSelected={
                                    router.pathname === PATH_NMS_SERVICES
                                }
                                isSubItem={true}
                            />
                        ),
                    },
                    {
                        name: 'Customers',
                        id: '9.3',
                        href: PATH_NMS_CUSTOMERS,
                        isSelected: router.pathname === PATH_NMS_CUSTOMERS,
                        renderItem: () => (
                            <WfoMenuItemLink
                                path={PATH_NMS_CUSTOMERS}
                                translationString="Customers"
                                isSelected={
                                    router.pathname === PATH_NMS_CUSTOMERS
                                }
                                isSubItem={true}
                            />
                        ),
                    },
                ],
            },
            {
                name: 'LIR Prefixes',
                id: '10',
                isSelected: router.pathname === PATH_LIR_PREFIXES,
                href: PATH_LIR_PREFIXES,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_LIR_PREFIXES}
                        translationString="LIR Prefixes"
                        isSelected={router.pathname === PATH_LIR_PREFIXES}
                    />
                ),
            },
            {
                name: 'Orchestrator V1 - production',
                id: '11',
                isSelected: router.pathname === ORCHESTRATOR_V1,
                href: ORCHESTRATOR_V1,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={ORCHESTRATOR_V1}
                        target="_blank"
                        translationString="Orchestrator V1"
                    />
                ),
            },
            {
                name: 'LIR Prefixes - Orch-V1-prod',
                id: '12',
                isSelected: router.pathname === IP_PREFIXES,
                href: IP_PREFIXES,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={IP_PREFIXES}
                        target="_blank"
                        translationString="LIR Prefixes - V1-prod"
                    />
                ),
            },
            {
                name: 'Known issues UI V2',
                id: '13',
                isSelected: router.pathname === ISSUE_LIST,
                href: ISSUE_LIST,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={ISSUE_LIST}
                        target="_blank"
                        translationString="Known issues UI V2"
                    />
                ),
            },
        ].filter(({ href }) =>
            menuItemIsAllowed(href, urlPolicyMap, isAllowed),
        );

    return (
        <WfoPageTemplate {...props} overrideMenuItems={getMenuItems}>
            {props.children}
        </WfoPageTemplate>
    );
};
