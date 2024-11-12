import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    GroupedData,
    WfoFirstPartUUID,
    WfoGroupedTable,
    WfoInlineNoteEdit,
    WfoLoading,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges/SurfNmsServiceStatusBadge';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { NmsServiceStatus, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisCustomersPageProps = {
    groupedData: GroupedData<RelatedSubscriptionForChassis> | undefined;
    isFetching: boolean;
};

export const SurfNmsChassisCustomersPage: FC<
    SurfNmsChassisCustomersPageProps
> = ({ groupedData, isFetching }) => {
    const t = useTranslations('nms.chassis.detail');

    if (!groupedData || isFetching) {
        return <WfoLoading />;
    }

    const columnConfig: WfoTableColumnConfig<RelatedSubscriptionForChassis> = {
        product: {
            label: t('common.service'),
            width: '100',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        status: {
            label: t('common.status'),
            columnType: ColumnType.DATA,
            width: '50',
            renderData: () => (
                <SurfNmsServiceStatusBadge
                    serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
                />
            ),
        },
        description: {
            label: t('common.description'),
            columnType: ColumnType.DATA,
            renderData: (value, record) => (
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        subscriptionId: {
            label: t('common.subscriptionId'),
            width: '75',
            columnType: ColumnType.DATA,
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
        },
        note: {
            label: t('common.note'),
            width: '15%',
            columnType: ColumnType.DATA,
            renderData: (value, row) => (
                <WfoInlineNoteEdit
                    subscriptionId={row.subscriptionId}
                    value={value}
                    onlyShowOnHover={true}
                />
            ),
        },
    };

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('customers.customer')}
                isLoading={isFetching}
            />
        </>
    );
};
