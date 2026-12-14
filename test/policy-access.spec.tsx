import React, { ReactNode } from 'react';

import { render, screen } from '@testing-library/react';

import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { IndexPage as NmsPage } from '@/pages/nms';
import { SchedulesPage } from '@/pages/schedules';
import { NewSchedulePage } from '@/pages/schedules/new';

const mockIsAllowed = jest.fn();
const mockPush = jest.fn();

jest.mock('next/router', () => ({
    useRouter: () => ({ push: mockPush }),
}));

jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    usePolicy: () => ({ isAllowed: mockIsAllowed }),
    WfoPageUnauthorized: () => <div>Unauthorized</div>,
    WfoPolicyRenderPageFallback: ({
        resource,
        children,
    }: {
        resource: string;
        children: ReactNode;
    }) => (mockIsAllowed(resource) ? children : <div>Unauthorized</div>),
    WfoSchedulesPage: () => <div>Schedules</div>,
    WfoScheduleFormPage: () => <div>New schedule</div>,
}));

describe('page policy access', () => {
    it.each([
        ['schedules', SchedulesPage, 'Schedules'],
        ['new schedule', NewSchedulePage, 'New schedule'],
    ])('allows the %s page with schedules permission', (_, Page, content) => {
        mockIsAllowed.mockImplementation(
            (resource: string) => resource === '/orchestrator/schedules/',
        );

        render(<Page />);

        expect(screen.getByText(content)).toBeInTheDocument();
        expect(mockIsAllowed).toHaveBeenCalledWith('/orchestrator/schedules/');
    });

    it.each([
        ['schedules', SchedulesPage],
        ['new schedule', NewSchedulePage],
    ])('denies the %s page when only metadata is permitted', (_, Page) => {
        mockIsAllowed.mockImplementation(
            (resource: string) => resource === '/orchestrator/metadata/',
        );

        render(<Page />);

        expect(screen.getByText('Unauthorized')).toBeInTheDocument();
        expect(mockIsAllowed).toHaveBeenCalledWith('/orchestrator/schedules/');
    });

    it('redirects to chassis with NMS permission', () => {
        mockIsAllowed.mockImplementation(
            (resource: string) => resource === '/orchestrator/nms/',
        );

        render(<NmsPage />);

        expect(mockIsAllowed).toHaveBeenCalledWith('/orchestrator/nms/');
        expect(mockPush).toHaveBeenCalledWith(PATH_NMS_CHASSIS);
    });

    it('denies NMS when only metadata is permitted', () => {
        mockIsAllowed.mockImplementation(
            (resource: string) => resource === '/orchestrator/metadata/',
        );

        render(<NmsPage />);

        expect(screen.getByText('Unauthorized')).toBeInTheDocument();
        expect(mockIsAllowed).toHaveBeenCalledWith('/orchestrator/nms/');
        expect(mockPush).not.toHaveBeenCalled();
    });
});
