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

import { SurfNmsServiceStatusBadge } from '@/components';
import { PATH_NMS_CUSTOMERS, PATH_NMS_SERVICES } from '@/constants-surf';
import { NmsServiceStatus, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisDetailServicesProps = {
    services: RelatedSubscriptionForChassis[];
    isFetching: boolean;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ services, isFetching }) => {
    const t = useTranslations('nms.chassis.detail');
    const tCommon = useTranslations('common');
    const router = useRouter();
    const { chassisNameQuery } = router.query;

    const groupedData = groupData(services, [
        (subscription) => subscription.product.productType,
    ]);

    const groupedDataSortedByProduct = Object.fromEntries(
        Object.entries(groupedData).sort(([productA], [productB]) =>
            productA.localeCompare(productB),
        ),
    );

    const columnConfig: WfoTableColumnConfig<RelatedSubscriptionForChassis> = {
        product: {
            label: t('common.service'),
            width: '100',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        status: {
            label: t('common.status'),
            width: '50',
            columnType: ColumnType.DATA,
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
        customer: {
            label: t('common.customer'),
            columnType: ColumnType.DATA,
            renderData: (value) => (
                <Link href={`${PATH_NMS_CUSTOMERS}/${value.shortcode}`}>
                    {value.fullname}
                </Link>
            ),
        },
        note: {
            label: t('common.note'),
            columnType: ColumnType.DATA,
            width: '20%',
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
            productType: relatedSubscription.product.productType,
            product: relatedSubscription.product.tag,
            status: relatedSubscription.status ?? '',
            subscriptionId: relatedSubscription.subscriptionId,
            description: relatedSubscription.description,
            customer: `${relatedSubscription.customer.shortcode} - ${relatedSubscription.customer.fullname}`,
            note: relatedSubscription.note ?? '',
        }));
    const csvKeyOrder = [
        'productType',
        'product',
        'status',
        'subscriptionId',
        'description',
        'customer',
        'note',
    ];
    const startExport = () => {
        csvDownloadHandlerSync(
            services,
            csvDataMapper,
            (data) => getPageInfoForSyncExport(data.length),
            csvKeyOrder,
            getCsvFileNameWithDate(
                `Chassis Detail (${chassisNameQuery}) - Services`,
            ),
        );
    };

    return (
        <>
            <EuiSpacer size="m" />
            <WfoGroupedTable
                data={groupedDataSortedByProduct}
                columnConfig={columnConfig}
                groupNameLabel={t('services.serviceType')}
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
