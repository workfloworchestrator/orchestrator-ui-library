import React, { useState } from 'react';

import {
    Criteria,
    EuiButton,
    EuiDescriptionList,
    EuiModal,
    EuiModalBody,
    EuiModalFooter,
    EuiModalHeader,
    EuiModalHeaderTitle,
} from '@elastic/eui';
import {
    SortOrder,
    WfoBasicTable,
    WfoDataSorting,
    WfoTableColumns,
    formatDate,
    getSortDirectionFromString,
} from '@orchestrator-ui/orchestrator-ui-components';

import { BackgroundJobLog, BackgroundJobLogColumns, IMSCircuit } from '@/types';

interface WfoBackgroundJobsModalProps {
    data: BackgroundJobLog[];
    closeModal: () => void;
}

const make_description_listitem = (
    attr: string,
    json_value: string,
): {
    title: string;
    description: string;
} => {
    switch (attr) {
        case 'circuits':
            const ciruit_names = JSON.parse(json_value).map(
                (circuit: IMSCircuit) =>
                    `"${circuit.ims_circuit_name || '???'}"`,
            );
            ciruit_names.sort();
            return {
                title: 'circuits',
                description: `[${ciruit_names.join(', ')}]`,
            };
        case 'subscription_info':
            const subscription_description =
                JSON.parse(json_value).description || '???';
            return {
                title: 'description',
                description: subscription_description,
            };
        default:
            return { title: attr, description: json_value };
    }
};

const render_context = (context: object) => {
    const items = Object.entries(context)
        .map(([attr, value]) => make_description_listitem(attr, value))
        .filter((item) => item !== undefined);
    items.sort((a, b) => (a.title < b.title ? -1 : 1));
    return (
        <EuiDescriptionList
            listItems={items}
            type="inline"
            align="left"
            compressed={true}
        />
    );
};

const mapBackgroundLogToColumns = (data: BackgroundJobLog[]) => {
    return data.map(({ entry_time, process_state, message, context }) => ({
        entryTime: entry_time,
        processState: process_state,
        message,
        context,
    }));
};

export const WfoBackgroundJobsModal = ({
    data,
    closeModal,
}: WfoBackgroundJobsModalProps) => {
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<BackgroundJobLogColumns>
    >({
        field: 'entryTime',
        sortOrder: SortOrder.DESC,
    });

    const columns: WfoTableColumns<BackgroundJobLogColumns> = {
        entryTime: {
            field: 'entryTime',
            name: 'Date',
            sortable: true,
            render: formatDate,
            width: '18%',
        },
        processState: {
            field: 'processState',
            name: 'State',
            sortable: true,
            width: '9%',
        },
        message: {
            field: 'message',
            name: 'Log message',
            sortable: true,
            truncateText: false,
            width: '35%',
        },
        context: {
            field: 'context',
            name: 'Context',
            sortable: true,
            render: (context: object) => render_context(context),
            width: '40%',
        },
    };

    const onCriteriaChange = ({ sort }: Criteria<BackgroundJobLogColumns>) => {
        if (sort) {
            const { field: sortField, direction: sortDirection } = sort;
            const sortOrder = getSortDirectionFromString(
                sortDirection,
            ) as SortOrder;
            setDataSorting({
                field: sortField,
                sortOrder: sortOrder,
            });
        }
    };

    const sortedData = mapBackgroundLogToColumns(data).sort(
        (a: BackgroundJobLogColumns, b: BackgroundJobLogColumns) => {
            const aValue = a[dataSorting.field];
            const bValue = b[dataSorting.field];
            if (aValue === bValue) {
                return 0;
            }
            if (aValue === null || aValue === undefined) {
                return 1;
            }
            if (bValue === null || bValue === undefined) {
                return -1;
            }
            return aValue > bValue
                ? dataSorting.sortOrder === SortOrder.ASC
                    ? 1
                    : -1
                : dataSorting.sortOrder === SortOrder.ASC
                  ? -1
                  : 1;
        },
    );

    return (
        <EuiModal style={{ minWidth: 1024 }} onClose={closeModal}>
            <EuiModalHeader>
                <EuiModalHeaderTitle>
                    <h1>Background job logs</h1>
                </EuiModalHeaderTitle>
            </EuiModalHeader>

            <EuiModalBody>
                <WfoBasicTable
                    data={sortedData}
                    columns={columns}
                    dataSorting={dataSorting}
                    onCriteriaChange={onCriteriaChange}
                    onUpdateDataSorting={(currentSort) => {
                        setDataSorting(currentSort);
                    }}
                />
            </EuiModalBody>

            <EuiModalFooter>
                <EuiButton onClick={closeModal} fill>
                    Close
                </EuiButton>
            </EuiModalFooter>
        </EuiModal>
    );
};
