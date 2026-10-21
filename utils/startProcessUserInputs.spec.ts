import { getStartProcessUserInputs } from './startProcessUserInputs';

describe('fiber planned work request inputs', () => {
    it('starts with the URL selected circuit before any visible form input', () => {
        const userInputs: object[] = [];

        const result = getStartProcessUserInputs(
            'task_fiber_planned_work',
            userInputs,
            '42',
        );

        expect(result).toEqual([{ selected_olo_circuit_id: 42 }]);
        expect(userInputs).toEqual([]);
    });

    it('keeps the bootstrap before the displayed history on every request', () => {
        const userInputs = [
            { olo_circuit_id: '42' },
            { ticket_choice: 'CHG-123' },
            { start_time: 1792616400, end_time: 1792620000 },
        ];

        const result = getStartProcessUserInputs(
            'task_fiber_planned_work',
            userInputs,
            '42',
        );

        expect(result).toEqual([
            { selected_olo_circuit_id: 42 },
            { olo_circuit_id: '42' },
            { ticket_choice: 'CHG-123' },
            { start_time: 1792616400, end_time: 1792620000 },
        ]);
        expect(userInputs).toHaveLength(3);
    });

    it.each([
        undefined,
        '',
        '0',
        '-42',
        '4.2',
        '1e3',
        'invalid',
        ['42'],
        '9007199254740992',
    ])(
        'adds an empty bootstrap when the selected circuit is invalid: %p',
        (selectedCircuit) => {
            const userInputs = [{ olo_circuit_id: '84' }];

            const result = getStartProcessUserInputs(
                'task_fiber_planned_work',
                userInputs,
                selectedCircuit,
            );

            expect(result).toEqual([{}, { olo_circuit_id: '84' }]);
        },
    );

    it('preserves other workflow inputs exactly even with an OLO URL parameter', () => {
        const userInputs = [{ subscription_id: 'subscription-1' }, {}];

        const result = getStartProcessUserInputs(
            'modify_note',
            userInputs,
            '42',
        );

        expect(result).toBe(userInputs);
    });
});
