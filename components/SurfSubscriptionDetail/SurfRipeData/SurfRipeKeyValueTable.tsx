import React, { FC } from 'react';

import Link from 'next/link';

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
                    <Link href={ripeKeyValue.link.href}>
                        {ripeKeyValue.value}
                    </Link>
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
