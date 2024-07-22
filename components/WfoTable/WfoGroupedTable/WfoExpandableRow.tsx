import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon, EuiText } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

export type WfoExpandableRowProps = {
    hasData: boolean;
    isExpanded: boolean;
    groupName: string;
    updateExpandedRows: (groupName: string) => void;
    numberOfRowsInGroup: number;
};

export const WfoExpandableRow: FC<WfoExpandableRowProps> = ({
    groupName,
    numberOfRowsInGroup,
    updateExpandedRows,
    isExpanded,
    hasData,
}) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('wfoComponents');

    return (
        <div css={{ display: 'flex', alignItems: 'center' }}>
            <EuiButtonIcon
                disabled={!hasData}
                aria-label={isExpanded ? t('collapse') : t('expand')}
                iconType={hasData && isExpanded ? 'arrowDown' : 'arrowRight'}
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                    updateExpandedRows(groupName);
                    event.stopPropagation();
                }}
            />

            <EuiText
                size="s"
                css={{
                    marginLeft: '12px',
                    fontWeight: theme.font.weight.medium,
                }}
            >{`${groupName} (${numberOfRowsInGroup})`}</EuiText>
        </div>
    );
};
