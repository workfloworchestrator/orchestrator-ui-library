import React, { useCallback, useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';
import { useGetFieldDataStorage } from 'pydantic-forms';

import { EuiFlexItem, EuiFormRow, EuiText } from '@elastic/eui';
import { css } from '@emotion/react';
import type { Option } from '@orchestrator-ui/orchestrator-ui-components';
import { WfoReactSelect } from '@orchestrator-ui/orchestrator-ui-components';

import {
    useFreePortsByNodeSubscriptionIdAndSpeedQuery,
    useGetNodeSubscriptionOptionsQuery,
} from '@/rtk/endpoints/formFields';
import type { NodeSubscriptionOption } from '@/types';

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
    nodeDisabled?: boolean;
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
    const fieldDataStorage = useGetFieldDataStorage();

    const fieldId = pydanticFormField.id;
    const uniformProps = getUniformsProps<ImsPortIdProps>(pydanticFormField);
    const {
        nodeSubscriptionId = '',
        interfaceSpeed,
        imsPortMode = 'all',
        nodeStatuses = ['active'],
        nodeDisabled = false,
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
    const [portId, setPortId] = useState<number | undefined | null>(value);
    const [ports, setPorts] = useState<ImsPort[]>([]);

    const {
        data: freePorts,
        error: freePortsError,
        isFetching,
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

    useEffect(() => {
        if (fieldDataStorage?.has(fieldId, value)) {
            const storedNodeId = fieldDataStorage.get(
                fieldId,
                value.toString(),
            ) as string;
            setPortId(value);
            setNodeId(storedNodeId);
        }
    }, [fieldDataStorage, fieldId, value]);

    const onChangeNode = useCallback(
        (selectedNodeId: string | undefined | null) => {
            const reset = () => {
                setPortId(undefined);
                onChange(undefined);
                setPorts([]);
                fieldDataStorage?.delete(fieldId);
            };

            if (selectedNodeId === undefined || selectedNodeId === null) {
                setNodeId(() => {
                    reset();
                    return '';
                });

                return;
            }
            // Clears the value when another selection is made
            if (!nodeId || nodeId !== selectedNodeId) {
                setNodeId(() => {
                    reset();
                    return selectedNodeId;
                });
            }
        },
        [fieldDataStorage, fieldId, nodeId, onChange],
    );

    const onChangePortId = useCallback(
        (portId: number | undefined | null) => {
            if (portId) {
                fieldDataStorage?.set(fieldId, portId.toString(), nodeId);
            }

            setPortId(portId);
            onChange(portId);
        },
        [fieldDataStorage, fieldId, nodeId, onChange],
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

    const nodesPlaceholder = isFetching
        ? t('widgets.nodePort.loadingNodes')
        : t('widgets.nodePort.selectNode');

    const portPlaceholder = isFetching
        ? t('widgets.nodePort.loadingPorts')
        : nodeId
          ? portOptions.length > 0
              ? t('widgets.nodePort.selectPort')
              : t('widgets.nodePort.noPorts')
          : t('widgets.nodePort.selectNodeFirst');

    return (
        <EuiFlexItem
            css={imsPortIdFieldStyling}
            data-testid={pydanticFormField.id}
        >
            <section>
                {(!nodeValue && nodeSubscriptionId && (
                    <EuiText size="m">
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
                                    onChange={onChangeNode}
                                    value={nodeId || ''}
                                    disabled={disabled || nodeDisabled}
                                    isLoading={isFetching}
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
                                <WfoReactSelect<number | undefined | null>
                                    options={portOptions}
                                    id={`${pydanticFormField.id}-port-selector`}
                                    onChange={onChangePortId}
                                    value={portId}
                                    disabled={
                                        disabled ||
                                        !nodeId ||
                                        portOptions.length === 0
                                    }
                                    isLoading={isFetching}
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
