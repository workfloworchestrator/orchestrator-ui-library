import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    PATH_SUBSCRIPTIONS,
    WfoBasicTable,
    WfoFirstPartUUID,
    WfoLoading,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoGroupedTable } from '@/components';
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { ExpandedRowParams, RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisDetailServicesProps = {
    chassisId: string;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ chassisId }) => {
    const t = useTranslations('nms.chassis.detail.services');

    const { data, isFetching } = useGetRelatedSubscriptionsForChassisQuery({
        first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
        after: 0,
        subscriptionId: chassisId,
    });

    if (!data) {
        return <WfoLoading />;
    }

    const groupedData = data.relatedSubscriptions.reduce<
        Record<string, RelatedSubscriptionForChassis[]>
    >((groupedData, relatedSubscription) => {
        const group = relatedSubscription.product.productType;

        return {
            ...groupedData,
            [group]: [...(groupedData[group] || []), relatedSubscription],
        };
    }, {});

    const columns: WfoTableColumns<RelatedSubscriptionForChassis> = {
        product: {
            field: 'product',
            name: t('service'),
            width: '100',
            filterable: false,
            sortable: false,
            render: (value) => value.tag,
        },
        subscriptionId: {
            field: 'subscriptionId',
            name: t('subscriptionId'),
            width: '120',
            filterable: false,
            sortable: false,
            render: (value) => <WfoFirstPartUUID UUID={value} />,
        },
        description: {
            field: 'description',
            name: t('description'),
            filterable: false,
            sortable: false,
            render: (value, record) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        note: {
            field: 'note',
            name: t('note'),
            filterable: false,
            sortable: false,
        },
    };

    const renderExpandedRow = ({
        data,
        columns,
        customTableStyle,
    }: ExpandedRowParams<RelatedSubscriptionForChassis>) => (
        <WfoBasicTable
            data={data}
            columns={columns}
            customTableStyle={customTableStyle}
        />
    );

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable
                data={groupedData}
                groupNameLabel={t('serviceType')}
                columns={columns}
                isLoading={isFetching}
                renderExpandedRow={renderExpandedRow}
            />
        </>
    );
};
