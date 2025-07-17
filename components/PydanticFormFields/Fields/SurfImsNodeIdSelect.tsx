import React from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import {
    WfoError,
    useImsNodesQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { Select } from './Select';
import { getUniformsProps } from './helper';

interface ImsNodeProps {
    locationCode: string;
    status: string;
    unsubscribedOnly: boolean;
}

export const SurfImsNodeIdSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations('pydanticForms');
    // The current backend passes extra information in the uniforms property
    // TODO: Handle this differently so have to reference uniforms anymore
    const uniformProps = getUniformsProps<ImsNodeProps>(pydanticFormField);

    const locationCode = uniformProps?.locationCode || '';
    const status = uniformProps?.status || 'PL';
    const unsubscribedOnly = uniformProps?.unsubscribedOnly || true;

    const { data, isLoading, error } = useImsNodesQuery(
        {
            locationCode,
            status,
            unsubscribedOnly,
        },
        { skip: !(locationCode && status) },
    );

    const options =
        data?.map((node) => ({
            label: node.name,
            value: node.id,
        })) || [];

    const placeholder =
        isLoading && locationCode
            ? t('widgets.node_select.nodes_loading')
            : data && data.length > 0
              ? t('widgets.node_select.select_node')
              : t('widgets.node_select.no_nodes_placeholder');

    if (error) {
        return <WfoError />;
    }
    return (
        <Select<number>
            data-testid={pydanticFormField.id}
            isLoading={isLoading}
            options={options}
            placeholder={placeholder}
            onChange={onChange}
            id={pydanticFormField.id}
            disabled={disabled}
            value={value}
        />
    );
};
