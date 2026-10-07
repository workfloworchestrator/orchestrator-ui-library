import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton } from '@elastic/eui';
import {
    ToastTypes,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useFlushWirelessCacheMutation } from '@/rtk/endpoints/wirelessCache';

/**
 * Drops the backend's cached Aruba Central data (30 minutes) for every customer, after which the
 * page on screen refetches live. For when a change made in Aruba Central has to show now.
 */
export const SurfWirelessFlushCacheButton = () => {
    const t = useTranslations('wireless.cache');
    const { showToastMessage } = useShowToastMessage();
    const [flushWirelessCache, { isLoading }] = useFlushWirelessCacheMutation();

    const showError = (text: string) =>
        showToastMessage(ToastTypes.ERROR, text, t('flushErrorTitle'));

    const flush = () =>
        flushWirelessCache()
            .unwrap()
            .then((result) => {
                if (result.__typename === 'MutationError') {
                    showError(result.details ?? result.message);
                    return;
                }
                showToastMessage(
                    ToastTypes.SUCCESS,
                    t('flushSuccessText'),
                    t('flushSuccessTitle'),
                );
            })
            .catch(() => showError(t('flushErrorText')));

    return (
        <EuiButton iconType="refresh" onClick={flush} isLoading={isLoading}>
            {t('flush')}
        </EuiButton>
    );
};
