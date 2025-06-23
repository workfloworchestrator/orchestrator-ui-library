import React, { FC } from 'react';

import { EuiLink } from '@elastic/eui';
import {
    WfoKeyValueTable,
    WfoKeyValueTableDataType,
} from '@orchestrator-ui/orchestrator-ui-components';

import { RipeKeyValue } from '@/types';

export type SurfRipeKeyValueTableProps = {
    data: RipeKeyValue[];
};

export const SurfRipeKeyValueTable: FC<SurfRipeKeyValueTableProps> = ({
    data,
}) => {
    const keyValues: WfoKeyValueTableDataType[] = data.map((ripeKeyValue) => {
        if (ripeKeyValue.link?.href) {
            return {
                key: ripeKeyValue.name,
                value: (
                    <EuiLink href={ripeKeyValue.link.href} target="_blank">
                        {ripeKeyValue.value}
                    </EuiLink>
                ),
            };
        }

        return {
            key: ripeKeyValue.name,
            value: ripeKeyValue.value,
        };
    });

    return (
        <>
            <WfoKeyValueTable keyValues={keyValues} />
        </>
    );
};
