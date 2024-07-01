import React from 'react';

import { EuiSpacer } from '@elastic/eui';

import {
    WfoTable,
    WfoTableColumnConfig,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/WfoTable';

export const SurfNmsChassisCustomersPage = () => {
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

    const columnConfig: WfoTableColumnConfig<MyType> = {
        age: 'Age',
        name: 'Name',
        comments: 'Comments',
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
    };

    return (
        <>
            <EuiSpacer />
            <WfoTable data={data} columnConfig={columnConfig} />
        </>
    );
};
