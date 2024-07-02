import React from 'react';

import { EuiSpacer } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    WfoTable,
    WfoTableColumnConfig,
    getWfoTableStyles,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/WfoTable';

type MyType = {
    name: string;
    age: number;
    comments?: string;
    prop1?: string;
    prop2?: string;
    prop3?: string;
    prop4?: string;
    prop5?: string;
    prop6?: string;
    prop7?: string;
    prop8?: string;
    prop9?: string;
    prop10?: string;
};

const data: MyType[] = [
    {
        name: 'John van der VeryLongName',
        age: 30,
    },
    {
        name: 'Jane',
        age: 25,
        comments: 'Some optional comment',
        prop1: 'prop1',
        prop2: 'prop2',
        prop3: 'prop3',
        prop4: 'prop4',
        prop5: 'prop5',
        prop6: 'prop6',
        prop7: 'prop7',
        prop8: 'prop8',
        prop9: 'prop9',
        prop10: 'prop10',
    },
    {
        name: 'Joe',
        age: 40,
    },
];

export const SurfNmsChassisCustomersPage = () => {
    const { headerStyle, rowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);

    const columnConfig: WfoTableColumnConfig<MyType> = {
        age: {
            label: 'Age',
            width: '150px',
        },
        name: {
            label: 'Name',
            width: 'fit-content',
        },
        comments: {
            label: 'Comments',
            width: 50, // same as '50px',
        },
        prop1: {
            label: 'prop1',
        },
        prop2: {
            label: 'prop2',
        },
        prop3: {
            label: 'prop3',
        },
        prop4: {
            label: 'prop4',
        },
        prop5: {
            label: 'prop5',
        },
        prop6: {
            label: 'prop6',
        },
        prop7: {
            label: 'prop7',
        },
        prop8: {
            label: 'prop8',
        },
        prop9: {
            label: 'prop9',
        },
        prop10: {
            label: 'prop10',
        },
    };

    return (
        <>
            <EuiSpacer />
            {/* Basic Example */}
            <div css={{ overflowX: 'auto' }}>
                <WfoTable data={data} columnConfig={columnConfig} />
            </div>

            <EuiSpacer size="xxl" />

            {/* Override header Example */}
            <div css={{ overflowX: 'auto' }}>
                <WfoTable
                    data={data}
                    columnConfig={columnConfig}
                    isLoading
                    overrideHeader={(tableHeaders) => (
                        <thead css={headerStyle}>
                            <tr css={rowStyle}>
                                <th></th>
                                <th
                                    colSpan={tableHeaders.length - 1}
                                    css={cellStyle}
                                >
                                    Test
                                </th>
                            </tr>
                        </thead>
                    )}
                />
            </div>
        </>
    );
};
