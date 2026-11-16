import React, { FC, useMemo } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiSideNavItemType } from '@elastic/eui';
import {
    OrchestratorConfigContext,
    PATH_METADATA,
    PATH_METADATA_PRODUCTS,
    PATH_METADATA_PRODUCT_BLOCKS,
    PATH_METADATA_RESOURCE_TYPES,
    PATH_METADATA_SCHEDULED_TASKS,
    PATH_METADATA_TASKS,
    PATH_METADATA_WORKFLOWS,
    PATH_SETTINGS,
    PATH_START,
    PATH_SUBSCRIPTIONS,
    PATH_TASKS,
    PATH_WORKFLOWS,
    WfoMenuItemLink,
    WfoPageTemplate,
    WfoPageTemplateProps,
    createSideNavDivider,
    menuItemIsAllowed,
    toOptionalArrayEntries,
    useGetOrchestratorConfig,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getFirstHref } from '@/components/SurfPageTemplate/utils';
import { useSurfWirelessAccess } from '@/components/SurfWireless/useSurfWirelessAccess';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';
import {
    PATH_LIR_PREFIXES,
    PATH_NMS,
    PATH_NMS_CHASSIS,
    PATH_NMS_CUSTOMERS,
    PATH_NMS_FIBERS,
    PATH_NMS_SERVICES,
    PATH_SERVICE_TICKETS,
    PATH_WIRELESS,
} from '@/constants-surf';

const urlPolicyMap = new Map<string, PolicyResourceSurf>([
    [PATH_SERVICE_TICKETS, PolicyResourceSurf.SERVICE_TICKETS],
    [PATH_NMS_FIBERS, PolicyResourceSurf.FIBERS],
    [PATH_NMS, PolicyResourceSurf.NMS],
    [PATH_LIR_PREFIXES, PolicyResourceSurf.LIR_PREFIXES],
    [PATH_TASKS, PolicyResourceSurf.TASKS],
    [PATH_WORKFLOWS, PolicyResourceSurf.WORKFLOWS],
    [PATH_SUBSCRIPTIONS, PolicyResourceSurf.SUBSCRIPTIONS],
    [PATH_SETTINGS, PolicyResourceSurf.SETTINGS],
    [PATH_METADATA, PolicyResourceSurf.METADATA],
]);

export const SurfPageTemplate: FC<WfoPageTemplateProps> = (props) => {
    const router = useRouter();
    const { isAllowed } = usePolicy();
    const hasSurfWirelessAccess = useSurfWirelessAccess();

    const t = useTranslations('main');

    const orchestratorMenuItems: EuiSideNavItemType<object>[] = [
        {
            name: t('subscriptions'),
            id: 'subscriptions',
            isSelected: router.pathname.startsWith(PATH_SUBSCRIPTIONS),
            href: PATH_SUBSCRIPTIONS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_SUBSCRIPTIONS}
                    translationString="subscriptions"
                    isSelected={router.pathname.startsWith(PATH_SUBSCRIPTIONS)}
                    isSubItem={true}
                />
            ),
        },
        {
            name: t('workflows'),
            id: 'workflows',
            isSelected: router.pathname.startsWith(PATH_WORKFLOWS),
            href: PATH_WORKFLOWS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_WORKFLOWS}
                    translationString="workflows"
                    isSelected={router.pathname.startsWith(PATH_WORKFLOWS)}
                    isSubItem={true}
                />
            ),
        },
        {
            name: t('tasks'),
            isSelected: router.pathname.startsWith(PATH_TASKS),
            id: 'tasks',
            href: PATH_TASKS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_TASKS}
                    translationString="tasks"
                    isSelected={router.pathname.startsWith(PATH_TASKS)}
                    isSubItem={true}
                />
            ),
        },
        {
            name: t('metadata'),
            id: 'metadata',
            href: PATH_METADATA,
            isSelected:
                router.pathname.substring(0, PATH_METADATA.length) ===
                PATH_METADATA,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_METADATA_PRODUCTS}
                    translationString="metadata"
                    hasSubItems={true}
                    isSelected={router.pathname.startsWith(PATH_METADATA)}
                    isSubItem={true}
                />
            ),
            items: [
                {
                    name: t('metadataProducts'),
                    id: 'metadata-products',
                    href: PATH_METADATA_PRODUCTS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_METADATA_PRODUCTS}
                            translationString="metadataProducts"
                            isSelected={
                                router.pathname === PATH_METADATA_PRODUCTS
                            }
                            isSubItem={true}
                        />
                    ),
                },
                {
                    name: t('metadataProductblocks'),
                    id: 'metadata-productblocks',
                    isSelected:
                        router.pathname === PATH_METADATA_PRODUCT_BLOCKS,
                    href: PATH_METADATA_PRODUCT_BLOCKS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_METADATA_PRODUCT_BLOCKS}
                            translationString="metadataProductblocks"
                            isSelected={
                                router.pathname === PATH_METADATA_PRODUCT_BLOCKS
                            }
                            isSubItem={true}
                        />
                    ),
                },
                {
                    name: t('metadataResourceTypes'),
                    id: 'metadata-resourceTypes',
                    href: PATH_METADATA_RESOURCE_TYPES,
                    isSelected:
                        router.pathname === PATH_METADATA_RESOURCE_TYPES,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_METADATA_RESOURCE_TYPES}
                            translationString="metadataResourceTypes"
                            isSelected={
                                router.pathname === PATH_METADATA_RESOURCE_TYPES
                            }
                            isSubItem={true}
                        />
                    ),
                },
                {
                    name: t('metadataWorkflows'),
                    id: 'metadata-workflows',
                    isSelected: router.pathname === PATH_METADATA_WORKFLOWS,
                    href: PATH_METADATA_WORKFLOWS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_METADATA_WORKFLOWS}
                            translationString="metadataWorkflows"
                            isSelected={
                                router.pathname === PATH_METADATA_WORKFLOWS
                            }
                            isSubItem={true}
                        />
                    ),
                },
                {
                    name: t('metadataTasks'),
                    id: 'metadata-tasks',
                    isSelected: router.pathname === PATH_METADATA_TASKS,
                    href: PATH_METADATA_TASKS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_METADATA_TASKS}
                            translationString="metadataTasks"
                            isSelected={router.pathname === PATH_METADATA_TASKS}
                            isSubItem={true}
                        />
                    ),
                },
                {
                    name: t('metadataScheduledTasks'),
                    id: 'metadata-scheduled-tasks',
                    isSelected:
                        router.pathname === PATH_METADATA_SCHEDULED_TASKS,
                    href: PATH_METADATA_SCHEDULED_TASKS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_METADATA_SCHEDULED_TASKS}
                            translationString="metadataScheduledTasks"
                            isSelected={
                                router.pathname ===
                                PATH_METADATA_SCHEDULED_TASKS
                            }
                            isSubItem={true}
                        />
                    ),
                },
            ],
        },
        {
            name: t('settings'),
            id: 'settings',
            isSelected: router.pathname === PATH_SETTINGS,
            href: PATH_SETTINGS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_SETTINGS}
                    translationString="settings"
                    isSelected={router.pathname === PATH_SETTINGS}
                    isSubItem={true}
                />
            ),
        },
    ].filter(({ href }) => menuItemIsAllowed(href, urlPolicyMap, isAllowed));

    const surfMenuItems: EuiSideNavItemType<object>[] = [
        {
            name: 'Service Tickets',
            id: 'serviceTickets',
            isSelected: router.pathname.startsWith(PATH_SERVICE_TICKETS),
            href: PATH_SERVICE_TICKETS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_SERVICE_TICKETS}
                    translationString="serviceTickets"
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
                    translationString="lirPrefixes"
                    isSelected={router.pathname === PATH_LIR_PREFIXES}
                />
            ),
        },
    ].filter(({ href }) => menuItemIsAllowed(href, urlPolicyMap, isAllowed));

    const nmsMenuItems: EuiSideNavItemType<object>[] = [
        {
            name: 'Chassis',
            id: 'nms-chassis',
            href: PATH_NMS_CHASSIS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_NMS_CHASSIS}
                    translationString="chassis"
                    isSelected={router.pathname.startsWith(PATH_NMS_CHASSIS)}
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
                    translationString="services"
                    isSelected={router.pathname.startsWith(PATH_NMS_SERVICES)}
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
                    translationString="customers"
                    isSelected={router.pathname.startsWith(PATH_NMS_CUSTOMERS)}
                />
            ),
        },
        {
            name: 'Fibers',
            id: 'nms-fibers',
            href: PATH_NMS_FIBERS,
            isSelected: router.pathname === PATH_NMS_FIBERS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_NMS_FIBERS}
                    translationString="fibers"
                    isSelected={router.pathname === PATH_NMS_FIBERS}
                />
            ),
        },
    ].filter(({ href }) => menuItemIsAllowed(href, urlPolicyMap, isAllowed));

    const wirelessMenuItems: EuiSideNavItemType<object>[] = [
        {
            name: 'SURFwireless',
            id: 'surfwireless',
            isSelected: router.pathname.startsWith(PATH_WIRELESS),
            href: PATH_WIRELESS,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_WIRELESS}
                    translationString="surfWireless"
                    isSelected={router.pathname.startsWith(PATH_WIRELESS)}
                />
            ),
        },
    ].filter(
        ({ href }) =>
            hasSurfWirelessAccess &&
            menuItemIsAllowed(href, urlPolicyMap, isAllowed),
    );

    const getMenuItems = (): EuiSideNavItemType<object>[] => [
        {
            name: t('start'),
            id: 'start',
            isSelected: router.pathname === PATH_START,
            href: PATH_START,
            renderItem: () => (
                <WfoMenuItemLink
                    path={PATH_START}
                    translationString="start"
                    isSelected={router.pathname === PATH_START}
                />
            ),
        },
        ...toOptionalArrayEntries(
            [createSideNavDivider(), ...nmsMenuItems],
            nmsMenuItems.length > 0,
        ),
        ...toOptionalArrayEntries(
            [createSideNavDivider(), ...wirelessMenuItems],
            wirelessMenuItems.length > 0,
        ),
        ...toOptionalArrayEntries(
            [createSideNavDivider(), ...surfMenuItems],
            surfMenuItems.length > 0,
        ),
        ...toOptionalArrayEntries(
            [
                createSideNavDivider(),
                {
                    name: 'Orchestrator',
                    id: 'orchestrator',
                    items: orchestratorMenuItems,
                    href: getFirstHref(orchestratorMenuItems[0]),
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={getFirstHref(orchestratorMenuItems[0])}
                            translationString="Orchestrator"
                            hasSubItems={true}
                            isSelected={[
                                PATH_SUBSCRIPTIONS,
                                PATH_WORKFLOWS,
                                PATH_TASKS,
                                PATH_METADATA,
                                PATH_SETTINGS,
                            ].some((path) => router.pathname.startsWith(path))}
                        />
                    ),
                },
            ],
            orchestratorMenuItems.length > 0,
        ),
    ];

    // WfoPageTemplate shows the agent chat popup to everyone once orchestratorAgentUrl is set, with no policy check
    // of its own. Withholding the URL from people the policy doesn't grant the agent to is what hides it for them.
    const orchestratorConfig = useGetOrchestratorConfig();
    const mayUseAgentChat = isAllowed(PolicyResourceSurf.AGENT_CHAT);
    const pageOrchestratorConfig = useMemo(
        () =>
            mayUseAgentChat
                ? orchestratorConfig
                : { ...orchestratorConfig, orchestratorAgentUrl: undefined },
        [orchestratorConfig, mayUseAgentChat],
    );

    return (
        <OrchestratorConfigContext.Provider value={pageOrchestratorConfig}>
            <WfoPageTemplate {...props} overrideMenuItems={getMenuItems}>
                {props.children}
            </WfoPageTemplate>
        </OrchestratorConfigContext.Provider>
    );
};
