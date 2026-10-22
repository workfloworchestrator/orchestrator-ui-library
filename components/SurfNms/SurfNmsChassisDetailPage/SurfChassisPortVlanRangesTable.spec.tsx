import React, { PropsWithChildren } from 'react';

import { NextIntlClientProvider } from 'next-intl';

import { EuiProvider } from '@elastic/eui';
import { wfoThemeModifications } from '@orchestrator-ui/orchestrator-ui-components';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

import { useGetVlansForPortSubscriptionQuery } from '../../../rtk/endpoints/vlanRangesForPort';
import { SurfChassisPortVlanRangesTable } from './SurfChassisPortVlanRangesTable';

jest.mock('../../../rtk/endpoints/vlanRangesForPort', () => ({
    useGetVlansForPortSubscriptionQuery: jest.fn(),
}));

const query = useGetVlansForPortSubscriptionQuery as jest.Mock;

const wrapper = ({ children }: PropsWithChildren) => (
    <NextIntlClientProvider
        locale="en-GB"
        timeZone="Europe/Amsterdam"
        messages={{
            common: { loading: 'Loading', noItemsFound: 'No items found' },
            nms: {
                chassis: {
                    detail: {
                        ports: {
                            vlanRange: 'VLAN range',
                            status: 'Status',
                            subscriptionId: 'Subscription ID',
                            description: 'Description',
                        },
                    },
                },
            },
        }}
    >
        <EuiProvider modify={wfoThemeModifications}>
            <table>
                <tbody>{children}</tbody>
            </table>
        </EuiProvider>
    </NextIntlClientProvider>
);

describe('chassis port services', () => {
    it('omits the nested table when the port has no services', () => {
        query.mockReturnValue({
            data: { subscriptionId: 'port-1', inUseBy: [] },
            isLoading: false,
        });

        render(<SurfChassisPortVlanRangesTable subscriptionId="port-1" />, {
            wrapper,
        });

        expect(screen.queryByText('VLAN range')).not.toBeInTheDocument();
        expect(screen.queryByText('No items found')).not.toBeInTheDocument();
        expect(screen.getAllByRole('table')).toHaveLength(1);
    });

    it('keeps the loading table while services are being fetched', () => {
        query.mockReturnValue({
            data: undefined,
            isLoading: true,
        });

        render(<SurfChassisPortVlanRangesTable subscriptionId="port-1" />, {
            wrapper,
        });

        expect(screen.getByText('Loading')).toBeInTheDocument();
    });

    it('shows the underlying service and its VLAN range', () => {
        query.mockReturnValue({
            data: {
                subscriptionId: 'port-1',
                inUseBy: [
                    {
                        subscriptionId: 'service-1',
                        description: 'SURFinternet',
                        saps: [
                            {
                                vlanrange: '100',
                                portSubscriptionId: 'port-1',
                            },
                        ],
                        inUseBy: [],
                    },
                ],
            },
            isLoading: false,
        });

        render(<SurfChassisPortVlanRangesTable subscriptionId="port-1" />, {
            wrapper,
        });

        expect(screen.getByText('100')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'SURFinternet' }),
        ).toHaveAttribute('href', '/nms/services/service-1');
    });
});
