import React, { FC } from 'react';

import { useRouter } from 'next/router';

import { EuiSideNavItemType } from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    WfoMenuItemLink,
    WfoPageTemplate,
    WfoPageTemplateProps,
    menuItemIsAllowed,
    sideNavMenuDivider,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';
import {
    ISSUE_LIST,
    PATH_LIR_PREFIXES,
    PATH_NMS,
    PATH_NMS_CHASSIS,
    PATH_NMS_CUSTOMERS,
    PATH_NMS_SERVICES,
    PATH_SERVICE_TICKETS,
} from '@/constants-surf';

const urlPolicyMap = new Map<string, PolicyResourceSurf>([
    [PATH_SERVICE_TICKETS, PolicyResourceSurf.SERVICE_TICKETS],
    [PATH_NMS, PolicyResourceSurf.NMS],
    [PATH_LIR_PREFIXES, PolicyResourceSurf.LIR_PREFIXES],
]);

export const SurfPageTemplate: FC<WfoPageTemplateProps> = (props) => {
    const router = useRouter();
    const { isAllowed } = usePolicy();

    const getMenuItems = (
        defaultMenuItems: EuiSideNavItemType<object>[],
    ): EuiSideNavItemType<object>[] => {
        const startMenuItem = defaultMenuItems.find(
            (menuItem) => menuItem.id === 'start',
        );

        const otherMenuItems = defaultMenuItems.filter(
            (menuItem) => menuItem.id !== 'start',
        );

        return [
            ...(startMenuItem ? [startMenuItem, sideNavMenuDivider] : []),
            {
                name: 'Chassis',
                id: 'nms-chassis',
                href: PATH_NMS_CHASSIS,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_NMS_CHASSIS}
                        translationString="Chassis"
                        isSelected={
                            router.pathname.substring(
                                0,
                                PATH_NMS_CHASSIS.length,
                            ) === PATH_NMS_CHASSIS
                        }
                        isSubItem={true}
                    />
                ),
            },
            {
                name: 'Services',
                id: 'nms-services',
                isSelected: router.pathname === PATH_NMS_SERVICES,
                href: PATH_NMS_SERVICES,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_NMS_SERVICES}
                        translationString="Services"
                        isSelected={
                            router.pathname.substring(
                                0,
                                PATH_NMS_SERVICES.length,
                            ) === PATH_NMS_SERVICES
                        }
                        isSubItem={true}
                    />
                ),
            },
            {
                name: 'Customers',
                id: 'nms-customers',
                href: PATH_NMS_CUSTOMERS,
                isSelected: router.pathname === PATH_NMS_CUSTOMERS,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_NMS_CUSTOMERS}
                        translationString="Customers"
                        isSelected={
                            router.pathname.substring(
                                0,
                                PATH_NMS_CUSTOMERS.length,
                            ) === PATH_NMS_CUSTOMERS
                        }
                        isSubItem={true}
                    />
                ),
            },
            sideNavMenuDivider,
            {
                name: 'Service Tickets',
                id: 'serviceTickets',
                isSelected: router.pathname.startsWith(PATH_SERVICE_TICKETS),
                href: PATH_SERVICE_TICKETS,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_SERVICE_TICKETS}
                        translationString="Service Tickets"
                        isSelected={router.pathname.startsWith(
                            PATH_SERVICE_TICKETS,
                        )}
                    />
                ),
            },
            {
                name: 'LIR Prefixes',
                id: 'lir-prefixes',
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
                name: 'Known issues UI V2',
                id: 'known-issues-ui-v2',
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
            sideNavMenuDivider,
            {
                name: 'Orchestrator',
                id: 'orchestrator',
                items: otherMenuItems,
                renderItem: () => (
                    <WfoMenuItemLink
                        path={PATH_SUBSCRIPTIONS}
                        translationString="Orchestrator"
                        // isSelected={
                        //     router.pathname.substring(0, PATH_NMS.length) ===
                        //     PATH_NMS
                        // }
                        hasSubItems={true}
                    />
                ),
            },
        ].filter(({ href }) =>
            menuItemIsAllowed(href, urlPolicyMap, isAllowed),
        );
    };

    return (
        <WfoPageTemplate {...props} overrideMenuItems={getMenuItems}>
            {props.children}
        </WfoPageTemplate>
    );
};
