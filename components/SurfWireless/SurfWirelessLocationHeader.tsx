import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoCallOut,
    WfoKeyValueTable,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfWirelessStatusBadge } from '@/components/SurfWireless/SurfWirelessStatusBadge';
import { WirelessLocation } from '@/types';

export type SurfWirelessLocationHeaderProps = {
    location: WirelessLocation;
};

export const SurfWirelessLocationHeader: FC<
    SurfWirelessLocationHeaderProps
> = ({ location }) => {
    const t = useTranslations('wireless.detail');
    const { jiraLocation, matchedArubaSite, notes } = location;

    const keyValues = [
        {
            key: t('status'),
            value: <SurfWirelessStatusBadge status={location.status} />,
        },
        { key: t('address'), value: jiraLocation?.address ?? '' },
        { key: t('city'), value: jiraLocation?.city ?? '' },
        { key: t('locationRef'), value: jiraLocation?.locationRef ?? '' },
        { key: t('institute'), value: jiraLocation?.institute ?? '' },
        { key: t('vendor'), value: location.vendor },
        { key: t('arubaSite'), value: matchedArubaSite?.name ?? '' },
        { key: t('imsLocationCode'), value: location.imsLocationCode },
    ];

    return (
        <>
            <WfoKeyValueTable keyValues={keyValues} />
            {notes.length > 0 && (
                <>
                    <EuiSpacer size="m" />
                    {/* Persistent facts about this location, not transient events, so they stay
                        on the page rather than becoming a toast. */}
                    <WfoCallOut
                        title={t('notes')}
                        color="warning"
                        iconType="warning"
                    >
                        <ul>
                            {notes.map((note) => (
                                <li key={note}>{note}</li>
                            ))}
                        </ul>
                    </WfoCallOut>
                </>
            )}
        </>
    );
};
