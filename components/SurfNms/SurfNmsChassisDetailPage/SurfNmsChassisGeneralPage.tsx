import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGrid, EuiFlexItem } from '@elastic/eui';
import {
    NmsChassisDetail,
    SubscriptionDetail,
    SubscriptionKeyValueBlock,
    WfoInSyncField,
    WfoJsonCodeBlock,
    WfoKeyValueTableDataType,
    WfoLoading,
    WfoProductStatusBadge,
    WfoSubscriptionDetailGeneralConfiguration,
    WfoSubscriptionStatusBadge,
    camelToHuman,
    formatDate,
    toOptionalArrayEntry,
} from '@orchestrator-ui/orchestrator-ui-components';

interface SurfNmsChassisGeneralPageProps {
    isLoading: boolean;
    chassisDetail: NmsChassisDetail;
    subscriptionDetail: SubscriptionDetail;
}

export const SurfNmsChassisGeneralPage = ({
    isLoading,
    chassisDetail,
    subscriptionDetail,
}: SurfNmsChassisGeneralPageProps) => {
    const t = useTranslations('subscriptions.detail');

    const hasCustomerDescriptions =
        subscriptionDetail?.customerDescriptions.length > 0;

    const getSubscriptionDetailBlockData = (): WfoKeyValueTableDataType[] => [
        {
            key: 'Product Type',
            value: chassisDetail.productType,
            textToCopy: chassisDetail.productType,
        },
        {
            key: t('subscriptionId'),
            value: subscriptionDetail.subscriptionId,
            textToCopy: subscriptionDetail.subscriptionId,
        },
        {
            key: t('productName'),
            value: subscriptionDetail.product.name,
        },
        {
            key: t('description'),
            value: subscriptionDetail.description,
        },
        {
            key: t('startDate'),
            value: formatDate(subscriptionDetail.startDate),
        },
        {
            key: t('endDate'),
            value: formatDate(subscriptionDetail.endDate),
        },
        {
            key: t('status'),
            value: (
                <WfoSubscriptionStatusBadge
                    status={subscriptionDetail.status}
                />
            ),
        },
        {
            key: t('insync'),
            value: <WfoInSyncField subscriptionDetail={subscriptionDetail} />,
        },
        {
            key: t('customer'),
            value:
                subscriptionDetail && subscriptionDetail.customer
                    ? `${subscriptionDetail.customer?.fullname}`
                    : '-',
        },
        {
            key: t('customerUuid'),
            value:
                subscriptionDetail && subscriptionDetail.customer
                    ? `${subscriptionDetail.customer?.customerId}`
                    : '-',
            textToCopy: subscriptionDetail.customer?.customerId,
        },
        ...toOptionalArrayEntry(
            {
                key: t('customerDescriptions'),
                value:
                    // <WfoCustomerDescriptionsField
                    //     customerDescriptions={
                    //         subscriptionDetail.customerDescriptions
                    //     }
                    // />
                    '',
            },
            hasCustomerDescriptions,
        ),
        {
            key: t('note'),
            value: (subscriptionDetail && subscriptionDetail.note) || '-',
        },
    ];

    const getMetadataBlockData = (): WfoKeyValueTableDataType[] =>
        Object.entries(subscriptionDetail?.metadata).map(([key, value]) => ({
            key: camelToHuman(key),
            value: <WfoJsonCodeBlock data={value} isBasicStyle />,
        }));

    const getFixedInputBlockData = (): WfoKeyValueTableDataType[] =>
        subscriptionDetail?.fixedInputs.map((fixedInput) => ({
            key: fixedInput.field,
            value: fixedInput.value,
        }));

    const getProductInfoBlockData = (): WfoKeyValueTableDataType[] => {
        const product = subscriptionDetail?.product;
        return [
            {
                key: t('name'),
                value: product.name,
            },
            {
                key: t('description'),
                value: product.description,
            },
            {
                key: t('productType'),
                value: product.productType,
            },
            {
                key: t('tag'),
                value: product.tag,
            },
            {
                key: t('status'),
                value: <WfoProductStatusBadge status={product.status} />,
            },
            {
                key: t('created'),
                value: formatDate(product.createdAt),
            },
            {
                key: t('endDate'),
                value: formatDate(product.endDate),
            },
        ];
    };

    const hasMetadata = subscriptionDetail
        ? Object.entries(subscriptionDetail?.metadata).length > 0
        : false;
    const hasFixedInputs = subscriptionDetail?.fixedInputs.length > 0;

    const defaultConfiguration: WfoSubscriptionDetailGeneralConfiguration[] = [
        {
            id: 'blockTitleSubscriptionDetails',
            node: (
                <SubscriptionKeyValueBlock
                    title={t('blockTitleSubscriptionDetails')}
                    keyValues={getSubscriptionDetailBlockData()}
                />
            ),
        },
        ...toOptionalArrayEntry(
            {
                id: 'metadata',
                node: (
                    <SubscriptionKeyValueBlock
                        title={t('metadata')}
                        keyValues={getMetadataBlockData()}
                    />
                ),
            },
            hasMetadata,
        ),
        ...toOptionalArrayEntry(
            {
                id: 'blockTitleFixedInputs',
                node: (
                    <SubscriptionKeyValueBlock
                        title={t('blockTitleFixedInputs')}
                        keyValues={getFixedInputBlockData()}
                    />
                ),
            },
            hasFixedInputs,
        ),
        {
            id: 'blockTitleProductInfo',
            node: (
                <SubscriptionKeyValueBlock
                    title={t('blockTitleProductInfo')}
                    keyValues={getProductInfoBlockData()}
                />
            ),
        },
    ];

    // const configuration: WfoSubscriptionDetailGeneralConfiguration[] = subscriptionDetail ? defaultConfiguration : {
    //
    // };

    return isLoading ? (
        <WfoLoading />
    ) : (
        <EuiFlexGrid direction="row">
            {defaultConfiguration.map(({ id, node }) => (
                <EuiFlexItem key={id}>{node}</EuiFlexItem>
            ))}
        </EuiFlexGrid>
    );
};

export default SurfNmsChassisGeneralPage;
