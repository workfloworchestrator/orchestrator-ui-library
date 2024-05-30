import React from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiHorizontalRule,
    EuiPageHeader,
    EuiSpacer,
} from '@elastic/eui';
import { ipamStates } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfLirPrefixFilter } from '@/components/SurfLirPrefixes/SurfLirPrefixFilter';
import { SurfLirPrefixesList } from '@/components/SurfLirPrefixes/SurfLirPrefixesList';

const prefixStates = ipamStates
    .filter((s) => s)
    .map((state) => ({
        name: state ?? '',
        selected: state === 'Allocated',
        count: 0,
    }));

const rootPrefixes = [{ name: '145.0.0.0/9', selected: true, count: 0 }];

export const SurfLirPrefixesPage = () => {
    const t = useTranslations('lirPrefixes');

    return (
        <>
            <EuiPageHeader pageTitle={t('lirPrefixesPageTitle')} />
            <EuiSpacer size="m" />
            <EuiHorizontalRule />
            <EuiFlexGroup>
                <EuiFlexItem grow={true}>
                    <SurfLirPrefixFilter
                        items={rootPrefixes}
                        filterBy={() => {}}
                        selectAll={() => {}}
                        label={t('selectRootPrefixes')}
                    />
                </EuiFlexItem>
                <EuiFlexItem>
                    <SurfLirPrefixFilter
                        items={prefixStates}
                        filterBy={() => {}}
                        selectAll={() => {}}
                        label={t('selectPrefixState')}
                    />
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer />
            <SurfLirPrefixesList />
        </>
    );
};
