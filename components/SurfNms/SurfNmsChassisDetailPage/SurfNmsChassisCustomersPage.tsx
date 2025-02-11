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

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges/SurfNmsServiceStatusBadge';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    RelatedSubscriptionsForChassisVariables,
    useGetRelatedSubscriptionsForChassisQuery,
} from '@/rtk';
import { NmsServiceStatus, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisCustomersPageProps = {
    customersServices: RelatedSubscriptionForChassis[];
    isFetching: boolean;
    servicesGraphqlQueryVariables: RelatedSubscriptionsForChassisVariables;
};

export const SurfNmsChassisCustomersPage: FC<
    SurfNmsChassisCustomersPageProps
> = ({ customersServices, isFetching, servicesGraphqlQueryVariables }) => {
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
            width: '200px',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        status: {
            label: t('common.status'),
            columnType: ColumnType.DATA,
            width: '100px',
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
        note: {
            label: t('common.note'),
            width: '300px',
            columnType: ColumnType.DATA,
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
        const customersServicesStringified: StringifyObject<RelatedSubscriptionForChassis>[] =
            customersServices.map((customerService) => ({
                customer: `${customerService.customer.shortcode} - ${customerService.customer.fullname}`,
                productType: customerService.product.productType,
                product: customerService.product.tag,
                status:
                    customerService.status ?? NmsServiceStatus.NOT_AVAILABLE,
                subscriptionId: customerService.subscriptionId,
                description: customerService.description,
                note: customerService.note ?? '',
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

        initiateCsvFileDownload(
            customersServicesStringified,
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
