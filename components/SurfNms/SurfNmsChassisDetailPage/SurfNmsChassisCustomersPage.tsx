import React from 'react';

import { EuiSpacer } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    ColumnType,
    WfoTableColumnConfig,
    getWfoTableStyles,
} from '@/components/WfoTable';
import {
    GroupedData,
    WfoGroupedTable,
} from '@/components/WfoTable/WfoGroupedTable/WfoGroupedTable';

type MyType = {
    name: string;
    age: number;
    birthdate?: Date;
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
        birthdate: new Date(1990, 1, 1),
        comments: 'Some optional comment',
        prop1: 'prop1data',
        prop2: 'prop2data',
        prop3: 'prop3data',
        prop4: 'prop4data',
        prop5: 'prop5data',
        prop6: 'prop6data',
        prop7: 'prop7data',
        prop8: 'prop8data',
        prop9: 'prop9data',
        prop10: 'prop10data',
    },
    {
        name: 'Joe',
        age: 40,
    },
    {
        name: 'Jim',
        age: 35,
    },
    {
        name: 'Jill',
        age: 30,
    },
    {
        name: 'Jack',
        age: 25,
    },
];

export const SurfNmsChassisCustomersPage = () => {
    const { headerStyle, rowStyle, cellStyle, expandedRowStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);

    const columnConfig: WfoTableColumnConfig<MyType> = {
        plus: {
            columnType: ColumnType.CONTROL,
            renderControl: (row) => {
                return <div>+{row.age}+</div>;
            },
        },
        age: {
            label: 'Age',
            columnType: ColumnType.DATA,
            width: '150px',
            renderData: (cellValue) => cellValue,
        },
        birthdate: {
            label: 'Birthdate',
            columnType: ColumnType.DATA,
            renderData: (cellValue) => cellValue?.toUTCString(),
        },
        name: {
            label: 'Name',
            columnType: ColumnType.DATA,
            width: 'fit-content',
            renderData: (cellValue) => cellValue,
        },
        comments: {
            label: 'Comments',
            columnType: ColumnType.DATA,
            width: 50, // same as '50px',
        },
        prop1: {
            label: 'Prop1',
            columnType: ColumnType.DATA,
            width: '25vw',
        },
        prop2: {
            label: 'Prop2',
            columnType: ColumnType.DATA,
        },
        prop3: {
            label: 'Prop3',
            columnType: ColumnType.DATA,
        },
        prop4: {
            label: 'Prop4',
            columnType: ColumnType.DATA,
        },
        prop5: {
            label: 'Prop5',
            columnType: ColumnType.DATA,
        },
        prop6: {
            label: 'Prop6',
            columnType: ColumnType.DATA,
        },
        prop7: {
            label: 'Prop7',
            columnType: ColumnType.DATA,
        },
        prop8: {
            label: 'Prop8',
            columnType: ColumnType.DATA,
        },
        prop9: {
            label: 'Prop9',
            columnType: ColumnType.DATA,
        },
        prop10: {
            label: 'Prop10',
            columnType: ColumnType.DATA,
        },
    };

    const groupedData: GroupedData<MyType> = {
        Kit: {
            sp: data,
            ipbgp: [data[1]],
        },
        now: {
            sp: data,
            ipbgp: [data[1]],
        },
        avans: {
            sp: [data[0]],
            ipbgp: data,
        },
        'Test with SPACES!': {
            test1: {
                sp: data,
                ipbgp: [data[1]],
            },
            test2: {
                test2a: {
                    sp: data,
                    ipbgp: [data[1]],
                },
            },
            test3: {
                test3a: {
                    test3a1: {
                        sp: data,
                        ipbgp: [data[1]],
                    },
                },
            },
        },
    };

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable<MyType>
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel="Customer"
            />
        </>
    );
};
