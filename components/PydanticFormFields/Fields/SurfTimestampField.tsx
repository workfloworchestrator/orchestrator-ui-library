import React from 'react';

import moment from 'moment-timezone';
import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { EuiDatePicker } from '@elastic/eui';
import {
    localMomentToUtcTimestamp,
    utcTimestampToLocalMoment,
} from '@orchestrator-ui/orchestrator-ui-components';

const DATEPICKER_INTERVAL = 15;

export const SurfTimestampField = ({
    onChange,
    value,
    pydanticFormField,
    disabled,
}: PydanticFormControlledElementProps) => {
    const { schema } = pydanticFormField;

    const {
        dateFormat: dateTimeFormat,
        locale,
        max,
        min,
        showTimeSelect,
        timeFormat,
    } = schema.uniforms as unknown as {
        dateFormat?: string;
        locale?: string;
        max?: number;
        min?: number;
        showTimeSelect: boolean;
        timeFormat?: string;
    };
    const dateValue = value || schema.default;
    return (
        <EuiDatePicker
            disabled={disabled}
            timeIntervals={DATEPICKER_INTERVAL}
            selected={dateValue ? utcTimestampToLocalMoment(dateValue) : null}
            value={
                dateValue
                    ? utcTimestampToLocalMoment(dateValue).toLocaleString()
                    : undefined
            }
            onChange={(event) => {
                onChange(event ? localMomentToUtcTimestamp(event) : undefined);
            }}
            showTimeSelect={showTimeSelect}
            dateFormat={dateTimeFormat || undefined}
            timeFormat={timeFormat || undefined}
            locale={locale || 'en-en'}
            maxDate={max ? moment.unix(max) : undefined}
            minDate={min ? moment.unix(min) : undefined}
        />
    );
};
