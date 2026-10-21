import { FIBER_PLANNED_WORK_TASK_PATH } from '@/constants-surf';

export const getSelectedOloCircuitId = (
    selectedCircuit: string | string[] | undefined,
): number | undefined => {
    if (typeof selectedCircuit !== 'string' || !/^\d+$/.test(selectedCircuit)) {
        return undefined;
    }

    const circuitId = Number(selectedCircuit);
    return Number.isSafeInteger(circuitId) && circuitId > 0
        ? circuitId
        : undefined;
};

export const getStartProcessUserInputs = (
    workflowName: string,
    userInputs: object[],
    selectedCircuit: string | string[] | undefined,
): object[] => {
    if (workflowName !== FIBER_PLANNED_WORK_TASK_PATH) {
        return userInputs;
    }

    const circuitId = getSelectedOloCircuitId(selectedCircuit);
    const bootstrap =
        circuitId === undefined ? {} : { selected_olo_circuit_id: circuitId };

    // Pydantic Forms keeps only displayed pages in its request history.
    return [bootstrap, ...userInputs];
};
