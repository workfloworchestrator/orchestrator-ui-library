import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoFirstPartUUID,
    WfoLoading,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoGroupedTable } from '@/components';
import { useGetRelatedSubscriptionsForChassisQuery } from '@/rtk';
import { RelatedSubscriptionForChassis } from '@/types';

export type SurfNmsChassisDetailServicesProps = {
    chassisId: string;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ chassisId }) => {
    const t = useTranslations('nms.chassis.detail.services');

    const { data, isFetching } = useGetRelatedSubscriptionsForChassisQuery({
        first: 10000,
        after: 0,
        subscriptionId: chassisId,
    });

    if (!data) {
        return <WfoLoading />;
    }

    const groupedData = data.relatedSubscriptions.reduce(
        (acc, curr) => {
            const group = curr.product.productType;

            return {
                ...acc,
                [group]: [...(acc[group] || []), curr],
            };
        },
        {} as Record<string, RelatedSubscriptionForChassis[]>,
    );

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
                <Link href={`/subscriptions/${record.subscriptionId}`}>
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

    return (
        <>
            <EuiSpacer />
            <WfoGroupedTable
                data={groupedData}
                columns={columns}
                isLoading={isFetching}
            />
        </>
    );
};
