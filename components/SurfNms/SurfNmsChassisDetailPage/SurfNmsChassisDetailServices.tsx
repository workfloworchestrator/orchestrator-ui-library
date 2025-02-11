import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { EuiButtonEmpty, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    StringifyObject,
    Subscription,
    SubscriptionListResponse,
    UseQuery,
    WfoFirstPartUUID,
    WfoGroupedTable,
    WfoSubscriptionNoteEdit,
    WfoTableColumnConfig,
    getCsvFileNameWithDate,
    groupData,
    initiateCsvFileDownload,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components';
import { PATH_NMS_CUSTOMERS, PATH_NMS_SERVICES } from '@/constants-surf';
import {
    RelatedSubscriptionsForChassisVariables,
    useGetRelatedSubscriptionsForChassisQuery,
} from '@/rtk';
import { NmsServiceStatus, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisDetailServicesProps = {
    services: RelatedSubscriptionForChassis[];
    isFetching: boolean;
    servicesGraphqlQueryVariables: RelatedSubscriptionsForChassisVariables;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ services, isFetching, servicesGraphqlQueryVariables }) => {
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
            width: '150px',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        status: {
            label: t('common.status'),
            width: '100px',
            columnType: ColumnType.DATA,
            renderData: () => (
                <SurfNmsServiceStatusBadge
                    serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
                />
            ),
        },
        subscriptionId: {
            label: t('common.subscriptionId'),
            width: '100px',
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
            width: '300px',
            renderData: (value, row) => (
                <WfoSubscriptionNoteEdit
                    queryVariables={servicesGraphqlQueryVariables}
                    subscriptionId={row.subscriptionId}
                    onlyShowOnHover={true}
                    useQuery={
                        useGetRelatedSubscriptionsForChassisQuery as UseQuery<
                            SubscriptionListResponse,
                            Subscription
                        >
                    }
                />
            ),
        },
    };

    const startExport = () => {
        const servicesStringified: StringifyObject<RelatedSubscriptionForChassis>[] =
            services.map((service) => ({
                productType: service.product.productType,
                product: service.product.tag,
                status: service.status ?? NmsServiceStatus.NOT_AVAILABLE,
                subscriptionId: service.subscriptionId,
                description: service.description,
                customer: `${service.customer.shortcode} - ${service.customer.fullname}`,
                note: service.note ?? '',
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

        initiateCsvFileDownload(
            servicesStringified,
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
