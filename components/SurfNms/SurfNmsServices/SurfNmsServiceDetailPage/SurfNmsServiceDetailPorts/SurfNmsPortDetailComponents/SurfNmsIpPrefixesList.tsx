import React, { FC } from 'react';

import Link from 'next/link';

import { EuiText } from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import type { NmsIpPrefixesDetail } from '../types';

interface SurfNmsIpPrefixesListProps {
    ipPrefixes: NmsIpPrefixesDetail;
}

/*
 * The IP prefixes tab of a port card: one row per prefix, linking to the LIR
 * prefix subscription that owns it. The card panel scrolls when the list is
 * longer than the fixed tab height.
 */
export const SurfNmsIpPrefixesList: FC<SurfNmsIpPrefixesListProps> = ({
    ipPrefixes,
}) => {
    const { theme } = useOrchestratorTheme();

    return (
        <ul>
            {ipPrefixes.prefixes.map((ipPrefix) => (
                <li
                    key={`${ipPrefix.subscriptionId}-${ipPrefix.prefix}`}
                    css={{
                        padding: `${theme.size.s} ${theme.size.xs}`,
                        borderBottom: `1px solid ${theme.colors.lightShade}`,
                    }}
                >
                    <Link
                        href={`${PATH_SUBSCRIPTIONS}/${ipPrefix.subscriptionId}`}
                        title={ipPrefix.title}
                    >
                        <EuiText size="s">{ipPrefix.prefix}</EuiText>
                    </Link>
                </li>
            ))}
        </ul>
    );
};
