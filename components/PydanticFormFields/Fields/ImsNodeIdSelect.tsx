import React from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';

import {
    WfoError,
    useImsNodesQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { Select } from './Select';

export const ImsNodeIdSelect: PydanticFormControlledElement = ({
    pydanticFormField,
    onChange,
    value,
    disabled,
}) => {
    const t = useTranslations('pydanticForms');
    // The current backend passes extra information in the uniforms property
    // TODO: Handle this differently so have to reference uniforms anymore
    const fieldSchema = pydanticFormField.schema;

    const locationCode: string = fieldSchema?.uniforms?.locationCode as string;
    const status: string = (fieldSchema?.uniforms?.status as string) || 'PL';
    const unsubscribedOnly: boolean =
        (fieldSchema?.uniforms?.unsubscribedOnly as boolean) || true;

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
