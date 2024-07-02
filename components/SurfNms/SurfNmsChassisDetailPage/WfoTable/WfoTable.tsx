import React, { CSSProperties, ReactNode } from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getWfoTableStyles } from '@/components/SurfNms/SurfNmsChassisDetailPage/WfoTable/styles';

// Todo list:
// DONE -- Make it possible to override styles
// -- Make it possible to override header
// -- Add loading indicator
// -- Add non-data columns
// -- Add sorting
// -- Add filtering
// -- Add pagination

export type WfoTableConfigItem = {
    label: string;
    width?: CSSProperties['width'];
};

// Todo for now the string represents the visible name of the column, should be an object eventually
export type WfoTableColumnConfig<T> = Record<keyof T, WfoTableConfigItem>;

export type WfoTableProps<T extends object> = {
    data: T[];
    columnConfig: WfoTableColumnConfig<T>;
    overrideHeader?: (
        tableHeaders: Array<keyof T>,
        columnConfig: WfoTableColumnConfig<T>,
    ) => ReactNode;
    className?: string;
};

export const WfoTable = <T extends object>({
    data,
    columnConfig,
    overrideHeader,
    className,
}: WfoTableProps<T>) => {
    const { tableStyle, headerStyle, cellStyle, rowStyle, setWidth } =
        useWithOrchestratorTheme(getWfoTableStyles);
    const tableHeaders = Object.keys(columnConfig) as Array<keyof T>;

    return (
        <table className={className} css={tableStyle}>
            {overrideHeader ? (
                overrideHeader(tableHeaders, columnConfig)
            ) : (
                <thead css={headerStyle}>
                    <tr css={rowStyle}>
                        {tableHeaders.map((header) => (
                            <th
                                key={header.toString()}
                                css={[
                                    cellStyle,
                                    // remove this line to always have the headers fully readable
                                    setWidth(columnConfig[header].width),
                                ]}
                            >
                                {columnConfig[header].label}
                            </th>
                        ))}
                    </tr>
                </thead>
            )}
            <tbody>
                {data.map((row, index) => (
                    <tr key={index} css={rowStyle}>
                        {tableHeaders.map((header) => (
                            <td
                                key={header.toString()}
                                css={[
                                    cellStyle,
                                    setWidth(columnConfig[header].width),
                                ]}
                            >
                                {row[header]?.toString()}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};
