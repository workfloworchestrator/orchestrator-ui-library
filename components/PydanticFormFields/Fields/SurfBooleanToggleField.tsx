import React, { useEffect, useState } from 'react';

import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { EuiSwitch } from '@elastic/eui';

export const SurfBooleanToggleField = ({
    value,
    onChange,
}: PydanticFormControlledElementProps) => {
    const [isToggled, setIsToggled] = useState<boolean>(value || false);

    useEffect(() => {
        const booleanValue: boolean = value || false;
        if (booleanValue !== isToggled) {
            setIsToggled(booleanValue);
        }
    }, [value, isToggled]);

    return (
        <EuiSwitch
            label=""
            checked={isToggled}
            onChange={() => {
                setIsToggled(!isToggled);
                onChange(!isToggled);
            }}
            css={{ marginTop: '4px' }}
        />
    );
};
