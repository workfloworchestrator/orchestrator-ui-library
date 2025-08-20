import React, { useCallback, useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import { EuiFlexItem, EuiFormRow, EuiText } from '@elastic/eui';
import { css } from '@emotion/react';
import {
    WfoReactSelect,
    useFreePortsByNodeSubscriptionIdAndSpeedQuery,
    useGetNodeSubscriptionOptionsQuery,
} from '@orchestrator-ui/orchestrator-ui-components';
import type {
    NodeSubscriptionOption,
    Option,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getUniformsProps } from './helper';

export interface ImsPort {
    id: number;
    line_name: string;
    node: string;
    port: string;
    iface_type: string;
    patchposition: string;
    status: string;
}
interface ImsPortIdProps {
    nodeSubscriptionId?: string;
    interfaceSpeed: number | string;
    imsPortMode?: 'patched' | 'unpatched' | 'all';
    nodeStatuses?: ('active' | 'provisioning')[];
}

const imsPortIdFieldStyling = css`
    section.node-port {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;

        div.node-select {
            width: 50%;
        }
        div.port-select {
            width: 50%;
            padding-left: 5px;
        }
    }
`;

export const SurfImsPortIdSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    disabled,
    value,
}) => {
    const t = useTranslations('pydanticForms');
    const uniformProps = getUniformsProps<ImsPortIdProps>(pydanticFormField);
    const {
        nodeSubscriptionId = '',
        interfaceSpeed,
        imsPortMode = 'all',
        nodeStatuses = ['active'],
    } = uniformProps;

    const nodeToOptionCorelink = (
        nodeOption: NodeSubscriptionOption,
    ): Option => {
        return {
            value: nodeOption.subscriptionId,
            label: `${nodeOption.subscriptionId.substring(0, 8)} ${
                nodeOption.description.trim() || '<No description>'
            }`,
        };
    };

    const [nodeId, setNodeId] = useState<string>(nodeSubscriptionId);
    const [portId, setPortId] = useState<number | undefined>(value);
    const [ports, setPorts] = useState<ImsPort[]>([]);

    const {
        data: freePorts,
        error: freePortsError,
        isFetching: loading,
    } = useFreePortsByNodeSubscriptionIdAndSpeedQuery(
        {
            nodeSubscriptionId: nodeId,
            interfaceSpeed: interfaceSpeed as number,
            mode: imsPortMode,
        },
        {
            skip: !nodeId,
            refetchOnMountOrArgChange: true,
        },
    );

    const { data: nodeSubscriptionOptions } =
        useGetNodeSubscriptionOptionsQuery({
            statuses: nodeStatuses?.join('|') ?? 'active',
        });

    useEffect(() => {
        setPorts(freePorts ?? []);
    }, [freePorts, freePortsError]);

    const onChangeNodes = useCallback(
        (selectedNodeId: string | undefined) => {
            const reset = () => {
                setPortId(undefined);
                setPorts([]);
            };

            if (selectedNodeId === undefined) {
                setNodeId('');
                reset();
                return;
            }
            // Clears the value when another selection is made
            if (!nodeId || nodeId !== selectedNodeId) {
                reset();
                setNodeId(selectedNodeId);
            }
        },
        [nodeId],
    );

    const nodeOptions: Option[] =
        nodeSubscriptionOptions?.map(nodeToOptionCorelink) || [];

    nodeOptions.sort((x, y) => x.label.localeCompare(y.label));
    const nodeValue = nodeOptions.find(
        (option) => option.value === nodeId?.toString(),
    );

    const portOptions: Option<number>[] = ports
        .map((aPort) => ({
            value: aPort.id,
            label: `${aPort.port} (${aPort.status}) (${aPort.iface_type})`,
        }))
        .sort((x, y) => x.label.localeCompare(y.label));

    const nodesPlaceholder = loading
        ? t('widgets.nodePort.loadingNodes')
        : t('widgets.nodePort.selectNode');

    const portPlaceholder = loading
        ? t('widgets.nodePort.loadingPorts')
        : nodeId
          ? portOptions.length > 0
              ? t('widgets.nodePort.selectPort')
              : t('widgets.nodePort.noPorts')
          : t('widgets.nodePort.selectNodeFirst');

    const onChangePortId = useCallback(
        (portId: number | undefined) => {
            setPortId(portId);
            onChange(portId);
        },
        [onChange],
    );

    return (
        <EuiFlexItem
            css={imsPortIdFieldStyling}
            data-testid={pydanticFormField.id}
        >
            <section>
                {(!nodeValue && nodeSubscriptionId && (
                    <EuiText>
                        This Node subscription is missing. Please check the
                        nodes status: {nodeSubscriptionId}
                    </EuiText>
                )) || (
                    <section className="node-port">
                        <div className="node-select">
                            <EuiFormRow
                                label="Node"
                                id={`${pydanticFormField.id}-node-selector-row`}
                                fullWidth
                            >
                                <WfoReactSelect<string>
                                    options={nodeOptions}
                                    id={`${pydanticFormField.id}-node-selector-select`}
                                    onChange={onChangeNodes}
                                    value={nodeId || ''}
                                    disabled={disabled}
                                    isLoading={loading}
                                    placeholder={nodesPlaceholder}
                                />
                            </EuiFormRow>
                        </div>
                        <div className="port-select">
                            <EuiFormRow
                                label="Port"
                                id={pydanticFormField.id}
                                fullWidth
                            >
                                <WfoReactSelect<number | undefined>
                                    options={portOptions}
                                    id={`${pydanticFormField.id}-port-selector`}
                                    onChange={onChangePortId}
                                    value={portId}
                                    disabled={
                                        disabled ||
                                        !nodeId ||
                                        portOptions.length === 0
                                    }
                                    isLoading={loading}
                                    placeholder={portPlaceholder}
                                />
                            </EuiFormRow>
                        </div>
                    </section>
                )}
            </section>
        </EuiFlexItem>
    );
};
