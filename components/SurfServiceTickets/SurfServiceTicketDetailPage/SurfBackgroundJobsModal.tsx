import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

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

import {
    makeDescriptionListItem,
    mapBackgroundLogToColumns,
} from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { BackgroundJobLog, BackgroundJobLogColumns } from '@/types';
import { sortData } from '@/utils/listPageUtils';

interface WfoBackgroundJobsModalProps {
    data: BackgroundJobLog[];
    closeModal: () => void;
}

const BackgroundJobContext = ({ jobContext }: { jobContext: object }) => {
    const items = Object.entries(jobContext)
        .map(([attr, value]) => makeDescriptionListItem(attr, value))
        .filter((item) => item !== undefined);
    items.sort((a, b) => a.title.localeCompare(b.title));
    return (
        <EuiDescriptionList
            listItems={items}
            type="inline"
            align="left"
            compressed={true}
        />
    );
};

export const SurfBackgroundJobsModal = ({
    data,
    closeModal,
}: WfoBackgroundJobsModalProps) => {
    const t = useTranslations('cim.serviceTickets.backgroundJobLogColumns');

    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<BackgroundJobLogColumns>
    >({
        field: 'entryTime',
        sortOrder: SortOrder.DESC,
    });

    const columns: WfoTableColumns<BackgroundJobLogColumns> = {
        entryTime: {
            field: 'entryTime',
            name: t('date'),
            sortable: true,
            render: formatDate,
            width: '18%',
        },
        processState: {
            field: 'processState',
            name: t('state'),
            sortable: true,
            width: '9%',
        },
        message: {
            field: 'message',
            name: t('logMessage'),
            sortable: true,
            truncateText: false,
            width: '35%',
        },
        context: {
            field: 'context',
            name: t('context'),
            sortable: true,
            render: (jobContext: object) => (
                <BackgroundJobContext jobContext={jobContext} />
            ),
            width: '40%',
        },
    };

    const onCriteriaChange = ({ sort }: Criteria<BackgroundJobLogColumns>) => {
        if (sort) {
            const { field: sortField, direction: sortDirection } = sort;
            const sortOrder = getSortDirectionFromString(sortDirection);
            if (!sortOrder) return;
            setDataSorting({
                field: sortField,
                sortOrder: sortOrder,
            });
        }
    };

    const sortedData = sortData(mapBackgroundLogToColumns(data), dataSorting);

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
