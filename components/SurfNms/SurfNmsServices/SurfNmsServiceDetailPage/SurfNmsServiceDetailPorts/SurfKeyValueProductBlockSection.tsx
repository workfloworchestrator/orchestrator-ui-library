import React, { FC } from 'react';

import {
    KEY_CELL_CLASS_NAME,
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
            {fieldValues.map((fieldValue) => {
                return fieldValue.value ? (
                    <WfoProductBlockKeyValueRow
                        css={{
                            [`.${KEY_CELL_CLASS_NAME}`]: {
                                width: '40%',
                            },
                        }}
                        key={fieldValue.field}
                        fieldValue={fieldValue}
                        allFieldValues={fieldValues}
                    />
                ) : null;
            })}
        </>
    );
};
