import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    PATH_SUBSCRIPTIONS,
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoInSyncField,
    WfoSubscriptionDetailNoteEdit,
    WfoSubscriptionStatusBadge,
    formatDate,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_NMS_CUSTOMERS } from '@/constants-surf';

export type SurfNmsServiceDetailSectionProps = {
    subscriptionDetail: SubscriptionDetail;
    isFetching: boolean;
};

export const SurfNmsServiceDetailSection: FC<
    SurfNmsServiceDetailSectionProps
> = ({ subscriptionDetail, isFetching }) => {
    const t = useTranslations('nms.services.general.detail');

    const {
        subscriptionId,
        product,
        description,
        startDate,
        endDate,
        status,
        customer,
    } = subscriptionDetail;

    const subscriptionDetailBlockData = [
        {
            key: t('productType'),
            value: product.productType,
        },
        {
            key: t('description'),
            value: description,
        },
        {
            key: t('customerAlias'),
            value: customer?.shortcode ?? '',
        },
        {
            key: t('subscriptionId'),
            value: (
                <Link href={`${PATH_SUBSCRIPTIONS}/${subscriptionId}`}>
                    {subscriptionId}
                </Link>
            ),
            textToCopy: subscriptionId,
        },
        {
            key: t('customer'),
            value: customer ? (
                <Link href={`${PATH_NMS_CUSTOMERS}/${customer.shortcode}`}>
                    {customer.fullname}
                </Link>
            ) : (
                '-'
            ),
        },
        {
            key: t('status'),
            value: <WfoSubscriptionStatusBadge status={status} />,
        },

        {
            key: t('productName'),
            value: product.name,
        },
        {
            key: t('startDate'),
            value: formatDate(startDate),
        },
        {
            key: t('endDate'),
            value: formatDate(endDate),
        },
        {
            key: t('insync'),
            value: (
                <WfoInSyncField
                    subscriptionDetail={subscriptionDetail}
                    isFetching={isFetching}
                />
            ),
        },
        {
            key: t('note'),
            value: (
                <WfoSubscriptionDetailNoteEdit
                    subscriptionId={subscriptionId}
                    onlyShowOnHover={true}
                />
            ),
        },
    ];

    return (
        <SubscriptionKeyValueBlock
            title={t('blockTitleSubscriptionDetails')}
            keyValues={subscriptionDetailBlockData}
        />
    );
};
