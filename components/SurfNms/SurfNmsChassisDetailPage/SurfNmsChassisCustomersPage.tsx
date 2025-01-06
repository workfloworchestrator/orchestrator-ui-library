import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    StringifyObject,
    WfoFirstPartUUID,
    WfoGroupedTable,
    WfoInlineNoteEdit,
    WfoTableColumnConfig,
    csvDownloadHandlerSync,
    getCsvFileNameWithDate,
    getPageInfoForSyncExport,
    groupData,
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
    const tCommon = useTranslations('common');
    const router = useRouter();
    const { chassisNameQuery } = router.query;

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

    const csvDataMapper = (
        data: RelatedSubscriptionForChassis[],
    ): StringifyObject<RelatedSubscriptionForChassis>[] =>
        data.map((relatedSubscription) => ({
            customer: `${relatedSubscription.customer.shortcode} - ${relatedSubscription.customer.fullname}`,
            productType: relatedSubscription.product.productType,
            product: relatedSubscription.product.tag,
            status: relatedSubscription.status ?? '',
            subscriptionId: relatedSubscription.subscriptionId,
            description: relatedSubscription.description,
            note: relatedSubscription.note ?? '',
        }));
    const csvKeyOrder: string[] = [
        'customer',
        'productType',
        'product',
        'status',
        'subscriptionId',
        'description',
        'note',
    ];
    const startExport = () => {
        csvDownloadHandlerSync(
            customersServices,
            csvDataMapper,
            (data) => getPageInfoForSyncExport(data.length),
            csvKeyOrder,
            getCsvFileNameWithDate(
                `Chassis Detail (${chassisNameQuery}) - Customers`,
            ),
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
                            {tCommon('export')}
                        </EuiButtonEmpty>
                        {expandButton}
                    </>
                )}
            />
        </>
    );
};
