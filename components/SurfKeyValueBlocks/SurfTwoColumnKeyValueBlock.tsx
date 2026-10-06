import React from 'react';

import {
    EuiFlexGrid,
    EuiFlexGroup,
    EuiFlexItem,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    WfoKeyValueTable,
    WfoKeyValueTableDataType,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

interface SurfTwoColumnKeyValueBlockProps {
    title: string;
    keyValuesLeft: WfoKeyValueTableDataType[];
    keyValuesRight: WfoKeyValueTableDataType[];
}

export const SurfTwoColumnKeyValueBlock: React.FC<
    SurfTwoColumnKeyValueBlockProps
> = ({ title, keyValuesLeft, keyValuesRight }) => {
    const { theme } = useOrchestratorTheme();

    return (
        <>
            <EuiSpacer size={'m'} />
            <div>
                <div style={{ marginTop: 5 }}>
                    <EuiFlexGroup justifyContent="spaceBetween">
                        <EuiFlexItem>
                            <EuiText
                                size="m"
                                grow={false}
                                css={{
                                    fontWeight: theme.font.weight.semiBold,
                                }}
                            >
                                {title}
                            </EuiText>
                        </EuiFlexItem>
                    </EuiFlexGroup>

                    <EuiSpacer size={'m'} />
                    <EuiFlexGrid direction={'row'} columns={2} gutterSize={'l'}>
                        <EuiFlexItem>
                            <WfoKeyValueTable
                                keyValues={keyValuesLeft}
                                showCopyToClipboardIcon={true}
                            />
                        </EuiFlexItem>
                        <EuiFlexItem>
                            <WfoKeyValueTable
                                keyValues={keyValuesRight}
                                showCopyToClipboardIcon={true}
                            />
                        </EuiFlexItem>
                    </EuiFlexGrid>
                </div>
            </div>
        </>
    );
};
