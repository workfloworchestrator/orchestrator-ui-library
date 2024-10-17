import React, { FC } from 'react';

import { EuiFlexGrid, EuiFlexItem } from '@elastic/eui';
import {
    SubscriptionDetail,
    WfoSubscriptionDetailGeneralConfiguration,
    WfoSubscriptionFixedInputSection,
    WfoSubscriptionGeneralSections,
    WfoSubscriptionMetadataSection,
    WfoSubscriptionProductInfoSection,
    toOptionalArrayEntry,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceDetailSection } from '../SurfNmsServiceDetailSection';

export type SurfNmsServiceDetailGeneralProps = {
    subscriptionDetail: SubscriptionDetail;
    isFetching: boolean;
};

export const SurfNmsServiceDetailGeneral: FC<
    SurfNmsServiceDetailGeneralProps
> = ({ subscriptionDetail, isFetching }) => {
    const { metadata, fixedInputs, product } = subscriptionDetail;

    const hasMetadata = Object.entries(metadata).length > 0;
    const hasFixedInputs = fixedInputs.length > 0;

    const configuration: WfoSubscriptionDetailGeneralConfiguration[] = [
        {
            id: WfoSubscriptionGeneralSections.BLOCK_TITLE_SUBSCRIPTION_DETAILS,
            node: (
                <SurfNmsServiceDetailSection
                    subscriptionDetail={subscriptionDetail}
                    isFetching={isFetching}
                />
            ),
        },
        ...toOptionalArrayEntry(
            {
                id: WfoSubscriptionGeneralSections.BLOCK_TITLE_METADATA,
                node: <WfoSubscriptionMetadataSection metadata={metadata} />,
            },
            hasMetadata,
        ),
        ...toOptionalArrayEntry(
            {
                id: WfoSubscriptionGeneralSections.BLOCK_TITLE_FIXED_INPUTS,
                node: (
                    <WfoSubscriptionFixedInputSection
                        fixedInputs={fixedInputs}
                    />
                ),
            },
            hasFixedInputs,
        ),
        {
            id: WfoSubscriptionGeneralSections.BLOCK_TITLE_PRODUCT_INFO,
            node: <WfoSubscriptionProductInfoSection product={product} />,
        },
    ];

    return (
        <EuiFlexGrid direction="row">
            {configuration.map(({ id, node }) => (
                <EuiFlexItem key={id}>{node}</EuiFlexItem>
            ))}
        </EuiFlexGrid>
    );
};
