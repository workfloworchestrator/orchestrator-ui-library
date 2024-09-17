import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiButton,
    EuiDescriptionList,
    EuiModal,
    EuiModalBody,
    EuiModalFooter,
    EuiModalHeader,
    EuiModalHeaderTitle,
} from '@elastic/eui';
import {
    ColumnType,
    SortOrder,
    WfoDataSorting,
    WfoMultilineCell,
    WfoTable,
    WfoTableColumnConfig,
    formatDate,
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

    const columns: WfoTableColumnConfig<BackgroundJobLogColumns> = {
        entryTime: {
            columnType: ColumnType.DATA,
            label: t('date'),
            isSortable: true,
            renderData: formatDate,
        },
        processState: {
            columnType: ColumnType.DATA,
            label: t('state'),
            isSortable: true,
        },
        message: {
            columnType: ColumnType.DATA,
            label: t('logMessage'),
            isSortable: true,
            renderData: (message: string) => (
                <WfoMultilineCell>{message}</WfoMultilineCell>
            ),
        },
        context: {
            columnType: ColumnType.DATA,
            label: t('context'),
            isSortable: true,
            renderData: (jobContext: object) => (
                <WfoMultilineCell>
                    <BackgroundJobContext jobContext={jobContext} />
                </WfoMultilineCell>
            ),
        },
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
                <WfoTable
                    data={sortedData}
                    columnConfig={columns}
                    dataSorting={[dataSorting]}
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
