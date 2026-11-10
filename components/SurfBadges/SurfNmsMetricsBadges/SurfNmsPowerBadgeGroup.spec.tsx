import React, { PropsWithChildren } from 'react';

import { NextIntlClientProvider } from 'next-intl';

import { EuiProvider } from '@elastic/eui';
import { wfoThemeModifications } from '@orchestrator-ui/orchestrator-ui-components';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';

import appMessages from '@/translations/en-GB.json';

import { SurfNmsPowerBadgeGroup } from './SurfNmsPowerBadgeGroup';

const notApplicableMessage =
    appMessages.nms.chassis.detail.ports.aggregationPortPowerNotApplicable;

const wrapper = ({ children }: PropsWithChildren) => (
    <NextIntlClientProvider
        locale="en-GB"
        timeZone="Europe/Amsterdam"
        messages={appMessages}
    >
        <EuiProvider modify={wfoThemeModifications}>{children}</EuiProvider>
    </NextIntlClientProvider>
);

describe('SurfNmsPowerBadgeGroup', () => {
    it('shows NA right away for a port without Rx/Tx, even while power is loading', async () => {
        render(
            <SurfNmsPowerBadgeGroup
                powerLoading
                notApplicableMessage={notApplicableMessage}
            />,
            { wrapper },
        );

        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        const naBadges = screen.getAllByText('NA');
        expect(naBadges).toHaveLength(2);

        fireEvent.mouseOver(naBadges[0]);
        expect(await screen.findByRole('tooltip')).toHaveTextContent(
            notApplicableMessage,
        );
    });

    it('shows a spinner while Rx/Tx of a port with optics is loading', () => {
        render(<SurfNmsPowerBadgeGroup powerLoading />, { wrapper });

        expect(screen.getAllByRole('progressbar')).toHaveLength(2);
        expect(screen.queryByText('NA')).not.toBeInTheDocument();
    });
});
