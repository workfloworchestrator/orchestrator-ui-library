import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    WfoFirstPartUUID,
    WfoGroupedTable,
    WfoInlineNoteEdit,
    WfoTableColumnConfig,
    csvDownloadHandlerSync,
    getCsvFileNameWithDate,
    getPageInfoForSyncExport,
    groupData,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges/SurfNmsServiceStatusBadge';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { NmsServiceStatus, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisCustomersPageProps = {
    customersServices: RelatedSubscriptionForChassis[];
    isFetching: boolean;
};

export const SurfNmsChassisCustomersPage: FC<
    SurfNmsChassisCustomersPageProps
> = ({ customersServices, isFetching }) => {
    const t = useTranslations('nms.chassis.detail');
    const router = useRouter();
    const { chassisNameQuery } = router.query;
    const { showToastMessage } = useShowToastMessage();

    const groupedServiceDataByCustomer =
        customersServices &&
        groupData(customersServices, [
            (subscription) => subscription.customer.fullname,
            (subscription) => subscription.product.productType,
        ]);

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
        subscriptionId: {
            label: t('common.subscriptionId'),
            width: '75',
            columnType: ColumnType.DATA,
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value) => value,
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

    const startExport = () => {
        csvDownloadHandlerSync(
            customersServices,
            (data) =>
                data.map(
                    ({
                        product,
                        status,
                        subscriptionId,
                        description,
                        customer,
                        note,
                    }) => ({
                        customer: `${customer.shortcode} - ${customer.fullname}`,
                        productType: product.productType,
                        product: product.tag,
                        status: status ?? '',
                        subscriptionId,
                        description,
                        note: note ?? '',
                    }),
                ),
            (data) => getPageInfoForSyncExport(data.length),
            [
                'customer',
                'productType',
                ...Object.keys(columnConfig).filter(
                    (colKey) => colKey !== 'customer',
                ),
            ],
            getCsvFileNameWithDate(
                `Chassis Detail (${chassisNameQuery}) - Customers`,
            ),
            showToastMessage,
            t,
        );
    };

    return (
        <>
            <EuiSpacer size="m" />
            <WfoGroupedTable
                data={groupedServiceDataByCustomer}
                columnConfig={columnConfig}
                groupNameLabel={t('customers.customer')}
                isLoading={isFetching}
                overrideHeaderSection={(expandButton) => (
                    <>
                        <EuiButtonEmpty size="xs" onClick={startExport}>
                            Export DUMMY
                        </EuiButtonEmpty>
                        {expandButton}
                    </>
                )}
            />
        </>
    );
};
