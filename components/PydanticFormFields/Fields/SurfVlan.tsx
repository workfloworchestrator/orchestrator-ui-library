import React, { useEffect } from 'react';

import { useTranslations } from 'next-intl';
import type { PydanticFormControlledElement } from 'pydantic-forms';
import { getFormFieldIdWithPath, useGetForm } from 'pydantic-forms';

import { EuiFieldText, EuiText } from '@elastic/eui';
import { Global } from '@emotion/react';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { useVlansByServicePortQuery } from '@/rtk/endpoints/formFields';

import { useIsTaggedPort } from '../hooks/useIsTaggedPort';
import { getUniformsProps } from './helper';
import {
    SURF_FIELD_HELP_TEXT_CLASS,
    getSurfFieldHelpTextStyles,
} from './styles';

export type VlanRange = [number, number];

interface VlanProps {
    subscriptionFieldName: string;
    nsiVlansOnly: boolean;
}

export const SurfVlan: PydanticFormControlledElement = ({
    pydanticFormField,
    disabled,
    value,
    onChange,
}) => {
    const t = useTranslations();
    const reactHookForm = useGetForm();
    const helpTextStyles = useWithOrchestratorTheme(getSurfFieldHelpTextStyles);
    const uniformProps = getUniformsProps<VlanProps>(pydanticFormField);

    const subscriptionFieldName =
        uniformProps?.subscriptionFieldName || 'subscription_id';
    const subscriptionFieldId = getFormFieldIdWithPath(
        pydanticFormField.id,
        subscriptionFieldName,
    );
    const subscriptionId = reactHookForm.watch(subscriptionFieldId) || '';

    const nsiVlansOnly = uniformProps?.nsiVlansOnly || false;

    const [isFetchingTaggedPort, portIsTagged] =
        useIsTaggedPort(subscriptionId);

    const { data, isFetching: isFetchingVlans } = useVlansByServicePortQuery(
        { subscriptionId, nsiVlansOnly },
        {
            skip: !subscriptionId,
        },
    );

    const isFetching = isFetchingTaggedPort || isFetchingVlans;

    useEffect(() => {
        if (subscriptionId && !isFetching && !portIsTagged && value !== '0') {
            onChange('0');
        } else if (
            !disabled &&
            ((!subscriptionId && value !== '') ||
                (subscriptionId && portIsTagged && value === '0'))
        ) {
            onChange('');
        }
        // Adding the missing dependencies to the dependency array leads to an infinite loop
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onChange, subscriptionId, isFetching, portIsTagged]);

    const getPlaceholder = () => {
        return isFetching
            ? t('widgets.vlan.loadingIms')
            : subscriptionId
              ? t('widgets.vlan.placeholder')
              : t('widgets.vlan.placeholderNoServicePort');
    };

    const stringifyVlans = (vlanRange: VlanRange) => {
        if (vlanRange[0] === vlanRange[1]) {
            return vlanRange[0].toString();
        }
        return vlanRange.toString().replace(/,/g, '-');
    };
    const vlans = data ? data.map(stringifyVlans).join(',') : undefined;

    const getHelpMessage = () => {
        if (!isFetching && subscriptionId) {
            if (portIsTagged && nsiVlansOnly) {
                // For NSI ports we show the list of vlans that are available for this port

                return !vlans
                    ? t('widgets.vlan.nsiNoPortsAvailable')
                    : t('widgets.vlan.nsiVlansAvailable', {
                          vlans,
                      });
            } else if (portIsTagged) {
                // For Service ports we show the list of vlans already taken so that are NOT available for this port
                return !vlans
                    ? t('widgets.vlan.allPortsAvailable')
                    : t('widgets.vlan.vlansInUse', {
                          vlans,
                      });
            } else {
                return t('widgets.vlan.taggedOnly');
            }
        }
    };

    const helpMessage = getHelpMessage();

    return (
        <>
            <Global styles={helpTextStyles} />
            <EuiFieldText
                data-testid={pydanticFormField.id}
                isLoading={isFetching}
                fullWidth
                disabled={!subscriptionId || disabled || !portIsTagged}
                onChange={(event) => onChange(event.target.value)}
                placeholder={getPlaceholder()}
                type="text"
                value={value ?? ''}
            />
            {helpMessage && (
                <EuiText
                    size="xs"
                    className={SURF_FIELD_HELP_TEXT_CLASS}
                    title={helpMessage}
                >
                    {helpMessage}
                </EuiText>
            )}
        </>
    );
};
