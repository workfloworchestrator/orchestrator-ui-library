import React from 'react';

import { useTranslations } from 'next-intl';
import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { EuiButtonIcon, EuiText, EuiTextColor } from '@elastic/eui';
import {
    WfoTrash,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getLabelListStyles } from './styles';

const toStringArray = (value: unknown): string[] =>
    Array.isArray(value)
        ? value.filter(
              (listItem): listItem is string => typeof listItem === 'string',
          )
        : [];

export const SurfLabelList = ({
    pydanticFormField,
    value,
    onChange,
    disabled,
}: PydanticFormControlledElementProps) => {
    const t = useTranslations('pydanticForms.labelListField');
    const { theme } = useOrchestratorTheme();
    const { containerStyle, rowStyle, removedRowStyle } =
        useWithOrchestratorTheme(getLabelListStyles);

    const currentItems = toStringArray(value);
    const initialItems = toStringArray(pydanticFormField.default);
    const listItems = [
        ...initialItems,
        ...currentItems.filter((listItem) => !initialItems.includes(listItem)),
    ];

    const removeListItem = (listItemToRemove: string) =>
        onChange(
            currentItems.filter((listItem) => listItem !== listItemToRemove),
        );

    const restoreListItem = (listItemToRestore: string) =>
        onChange(
            listItems.filter(
                (listItem) =>
                    listItem === listItemToRestore ||
                    currentItems.includes(listItem),
            ),
        );

    if (listItems.length === 0) {
        return (
            <div css={containerStyle} data-testid={pydanticFormField.id}>
                <EuiText size="s">
                    <EuiTextColor color="subdued">
                        {t('noItemsAvailable')}
                    </EuiTextColor>
                </EuiText>
            </div>
        );
    }

    const renderButtonAction = (listItem: string, isRemoved: boolean) => {
        if (disabled) {
            return null;
        }

        if (isRemoved) {
            return (
                <EuiButtonIcon
                    iconType="undo"
                    size="s"
                    iconSize="l"
                    aria-label={t('undoRemove', { item: listItem })}
                    onClick={() => restoreListItem(listItem)}
                />
            );
        }

        return (
            <EuiButtonIcon
                iconType={() => <WfoTrash color={theme.colors.danger} />}
                size="s"
                color="danger"
                aria-label={t('remove', { item: listItem })}
                onClick={() => removeListItem(listItem)}
            />
        );
    };

    const renderListItem = (listItem: string) => {
        const isRemoved = !currentItems.includes(listItem);

        return (
            <div
                key={listItem}
                css={isRemoved ? [rowStyle, removedRowStyle] : rowStyle}
            >
                <EuiText size="s">
                    <EuiTextColor color={isRemoved ? 'subdued' : 'default'}>
                        {listItem}
                    </EuiTextColor>
                </EuiText>
                {renderButtonAction(listItem, isRemoved)}
            </div>
        );
    };

    return (
        <div css={containerStyle} data-testid={pydanticFormField.id}>
            {listItems.map(renderListItem)}
        </div>
    );
};
