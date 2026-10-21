import React from 'react';

import useSWR from 'swr';

import { render, screen } from '@testing-library/react';

import StartTaskPage from '../../../../pages/tasks/new/[taskName]';

const mockRouter = {
    isReady: true,
    query: {} as Record<string, string>,
};

jest.mock('next/router', () => ({ useRouter: () => mockRouter }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('../../../../rtk/endpoints/forms', () => ({}));
jest.mock('@orchestrator-ui/orchestrator-ui-components', () => ({
    WfoStartProcessPage: function FormPage() {
        // The library's form cache key omits the OLO URL context.
        const { data } = useSWR('pydantic-form-undefined', async () =>
            mockRouter.query.olo_circuit_id
                ? `Circuit ${mockRouter.query.olo_circuit_id}`
                : 'Choose a circuit',
        );

        return <p>{data}</p>;
    },
}));

describe('starting a fiber planned work task', () => {
    beforeEach(() => {
        mockRouter.isReady = true;
        mockRouter.query = {
            taskName: 'task_fiber_planned_work',
            olo_circuit_id: '42',
        };
    });

    it('waits for the router before starting the form', () => {
        mockRouter.isReady = false;

        render(<StartTaskPage />);

        expect(screen.queryByText('Circuit 42')).toBeNull();
        expect(screen.queryByRole('paragraph')).toBeNull();
    });

    it('loads a fresh form when switching selected circuits or choosing another fiber', async () => {
        const { rerender } = render(<StartTaskPage />);
        await screen.findByText('Circuit 42');

        mockRouter.query.olo_circuit_id = '84';
        rerender(<StartTaskPage />);

        expect(screen.queryByText('Circuit 42')).toBeNull();
        await screen.findByText('Circuit 84');
        expect(
            screen
                .getByRole('link', { name: 'chooseAnotherFiber' })
                .getAttribute('href'),
        ).toBe('/tasks/new/task_fiber_planned_work');

        delete mockRouter.query.olo_circuit_id;
        rerender(<StartTaskPage />);

        expect(screen.queryByText('Circuit 84')).toBeNull();
        await screen.findByText('Choose a circuit');
        expect(
            screen.queryByRole('link', { name: 'chooseAnotherFiber' }),
        ).toBeNull();
    });
});
