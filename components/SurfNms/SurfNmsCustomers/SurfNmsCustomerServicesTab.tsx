import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiButtonEmpty, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    CustomerDescriptions,
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    StringifyObject,
    Subscription,
    SubscriptionListResponse,
    UseQuery,
    WfoFirstPartUUID,
    WfoGroupedTable,
    WfoLoading,
    WfoSubscriptionNoteEdit,
    WfoTableColumnConfig,
    getCsvFileNameWithDate,
    groupData,
    initiateCsvFileDownload,
} from '@orchestrator-ui/orchestrator-ui-components';

import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    SubscriptionsForCustomerQueryVariables,
    noWirelessProductFilter,
    useGetSubscriptionsForCustomerQuery,
} from '@/rtk';
import { SubscriptionWithCustomerDescriptions } from '@/types';

type CustomerServiceListItem = Pick<
    Subscription,
    'subscriptionId' | 'description' | 'product' | 'note'
> & {
    customerDescriptions: Pick<
        CustomerDescriptions,
        'customerId' | 'description'
    >[];
};

export interface SurfNmsCustomerServicesTabProps {
    customerShortcode: string;
}

export const SurfNmsCustomerServicesTab: FC<
    SurfNmsCustomerServicesTabProps
> = ({ customerShortcode }) => {
    const tCommon = useTranslations('common');
    const t = useTranslations('nms.customers.detail.services');

    const queryVars: SubscriptionsForCustomerQueryVariables = {
        shortcode: customerShortcode,
        numberOfSubscriptionsPerCustomer:
            NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
        filterSubscriptionBy: [
            noWirelessProductFilter,
            {
                field: 'status',
                value: FILTER_NON_TERMINATED_VALUE,
            },
        ],
    };

    const { data, isLoading, isFetching } =
        useGetSubscriptionsForCustomerQuery(queryVars);
    const customerId = data?.customerId;

    const matchCustomerDescription = (
        customerDescriptions: Pick<
            CustomerDescriptions,
            'customerId' | 'description'
        >[],
    ) =>
        customerDescriptions.find(
            (customerDescription) =>
                customerDescription.customerId === customerId,
        )?.description ?? '';

    if (isLoading) {
        return <WfoLoading />;
    }

    const groupedData = data
        ? groupData(data.subscriptions, [
              (subscription) => subscription.product.productType,
          ])
        : {};

    const columnConfig: WfoTableColumnConfig<CustomerServiceListItem> = {
        product: {
            label: t('service'),
            width: '100',
            columnType: ColumnType.DATA,
            renderData: (value) => value.tag,
        },
        subscriptionId: {
            label: t('subscriptionId'),
            width: '120',
            columnType: ColumnType.DATA,
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value) => value,
        },
        description: {
            label: t('description'),
            columnType: ColumnType.DATA,
            renderData: (value, record) => (
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        customerDescriptions: {
            label: t('customerDescription'),
            columnType: ColumnType.DATA,
            renderData: (value) => matchCustomerDescription(value),
        },
        note: {
            columnType: ColumnType.DATA,
            label: t('note'),
            renderData: (value, row) => (
                <WfoSubscriptionNoteEdit
                    subscriptionId={row.subscriptionId}
                    onlyShowOnHover={true}
                    useQuery={
                        useGetSubscriptionsForCustomerQuery as UseQuery<
                            SubscriptionListResponse,
                            Subscription
                        >
                    }
                    queryVariables={queryVars}
                />
            ),
        },
    };

    const startExport = () => {
        const subscriptions: SubscriptionWithCustomerDescriptions[] =
            data?.subscriptions ?? [];
        const servicesStringified: StringifyObject<
            Partial<SubscriptionWithCustomerDescriptions>
        >[] = subscriptions.map((service) => ({
            serviceType: service.product.productType,
            service: service.product.tag,
            subscriptionId: service.subscriptionId,
            description: service.description,
            customerDescriptions: service.customerDescriptions.join(', '),
            note: service.note ?? '',
        }));

        const csvKeyOrder = [
            'serviceType',
            'service',
            'subscriptionId',
            'description',
            'customerDescriptions',
            'note',
        ];

        initiateCsvFileDownload(
            servicesStringified,
            csvKeyOrder,
            getCsvFileNameWithDate(
                `Customer (${customerShortcode}) - Services`,
            ),
        );
    };

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable<CustomerServiceListItem>
                data={groupedData}
                columnConfig={columnConfig}
                groupNameLabel={t('serviceType')}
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
