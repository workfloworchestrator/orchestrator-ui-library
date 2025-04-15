import React, { FC } from 'react';

import {
    RenderableFieldValue,
    WfoProductBlockKeyValueRow,
} from '@orchestrator-ui/orchestrator-ui-components';

interface SurfKeyValueProductBlockSectionProps {
    fieldValues: RenderableFieldValue[];
}

export const SurfKeyValueProductBlockSection: FC<
    SurfKeyValueProductBlockSectionProps
> = ({ fieldValues }) => {
    return (
        <>
            {fieldValues.map((fieldValue) => (
                <WfoProductBlockKeyValueRow
                    key={fieldValue.field}
                    fieldValue={fieldValue}
                    allFieldValues={fieldValues}
                />
            ))}
        </>
    );
};
