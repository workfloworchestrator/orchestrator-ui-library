import React, { useReducer } from 'react';

import { TranslationValues, useTranslations } from 'next-intl';
import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { EuiCheckbox, EuiFlexItem, EuiText } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getAcceptFieldStyles } from './styles';

interface AcceptState {
    checks: { [index: number]: boolean };
    skip: boolean;
    allChecked: boolean;
}

interface Action {
    field: number;
    type: string;
    value: boolean;
}

type AcceptItemType =
    | 'info'
    | 'label'
    | 'warning'
    | 'url'
    | 'checkbox'
    | '>checkbox'
    | 'checkbox?'
    | '>checkbox?'
    | 'skip'
    | 'margin'
    | 'value';
type AcceptItem = [string, AcceptItemType, Record<string, string>?];

export const SurfAcceptField = ({
    disabled,
    onChange,
    pydanticFormField,
}: PydanticFormControlledElementProps) => {
    const t = useTranslations();
    const { acceptFieldStyle } = useWithOrchestratorTheme(getAcceptFieldStyles);
    const schema = pydanticFormField.schema;
    const name = pydanticFormField.id;
    const i18nBaseKey = 'pydanticForms.backendTranslations';

    const data: AcceptItem[] = [
        [`${name}`, 'info', {}],
        [name, 'checkbox', {}],
    ];

    const [state, dispatch] = useReducer(
        (state: AcceptState, action: Action) => {
            if (action.type === 'skip') {
                state.skip = action.value;
                state.checks = {};
            } else {
                state.checks[action.field] = action.value;
            }

            // We intentionally skip optional checkboxes here
            state.allChecked = data!
                .map(
                    (entry: AcceptItem, index: number) =>
                        [entry, state.checks[index] || false] as [
                            AcceptItem,
                            boolean,
                        ],
                )
                .filter((entry: [AcceptItem, boolean]) =>
                    entry[0][1].endsWith('checkbox'),
                )
                .map((entry: [AcceptItem, boolean]) => entry[1])
                .every((check: boolean) => check);

            onChange(
                state.skip
                    ? 'SKIPPED'
                    : state.allChecked
                      ? 'ACCEPTED'
                      : 'INCOMPLETE',
            );

            return { ...state };
        },
        { checks: {}, skip: false, allChecked: false },
    );

    const nestedAcceptFields = ['accept_native_vlan_warning'];
    const labelBuilder = (
        key: string,
        interpolationValues: TranslationValues,
    ) => {
        const suffix = nestedAcceptFields.includes(pydanticFormField.id)
            ? '.accept'
            : null;
        const translationKey = `${i18nBaseKey}.${key}${suffix}`;
        return suffix ? t(translationKey, interpolationValues) : '';
    };

    return (
        <EuiFlexItem css={acceptFieldStyle}>
            <section className="acceptField">
                {data.map((entry, index) => {
                    const label = labelBuilder(
                        entry[0] as string,
                        entry[2] as TranslationValues,
                    );
                    const title = schema.title;

                    switch (entry[1]) {
                        case 'label':
                            return (
                                <EuiText
                                    size={'xs'}
                                    key={index}
                                    className="labelTitle"
                                >
                                    {title}
                                </EuiText>
                            );
                        case 'info':
                            return (
                                <EuiText key={index} size="m">
                                    {label}
                                </EuiText>
                            );
                        default:
                            return (
                                <EuiCheckbox
                                    id={entry[0]}
                                    key={index}
                                    name={entry[0]} // Index needed to allow checkboxes with same name (we can skip this in legacy mode)
                                    className={
                                        entry[1].startsWith('>')
                                            ? 'level_2'
                                            : undefined
                                    }
                                    onChange={(
                                        e: React.FormEvent<HTMLInputElement>,
                                    ) => {
                                        const target =
                                            e.target as HTMLInputElement;

                                        dispatch({
                                            field: index,
                                            type: 'check',
                                            value: target.checked,
                                        });
                                    }}
                                    checked={state.checks[index]}
                                    label={t(
                                        'pydanticForms.acceptField.accept',
                                    )}
                                    readOnly={state.skip || disabled}
                                />
                            );
                    }
                })}
            </section>
        </EuiFlexItem>
    );
};
