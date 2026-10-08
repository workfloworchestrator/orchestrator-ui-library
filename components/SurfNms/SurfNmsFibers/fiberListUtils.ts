import type { OloCircuit } from '@/rtk/endpoints/oloCircuits';

export type OloCircuitTableRow = {
    id: number;
    name: string;
    corelinkCount: number | null;
    corelinks: OloCircuit['corelinks'];
    vendors: string[];
    siteA: string | null;
    siteB: string | null;
    status: OloCircuit['status'];
    lengthM: number | null;
    circuit: string | null;
    rowKey: string;
};

export type OloCircuitSortableField = Exclude<
    keyof OloCircuitTableRow,
    'id' | 'corelinks' | 'rowKey'
>;

export const mapOloCircuitToTableRow = (
    circuit: OloCircuit,
): OloCircuitTableRow => ({
    id: circuit.id,
    name: circuit.name,
    corelinkCount: circuit.corelinkCount,
    corelinks: circuit.corelinks,
    vendors: circuit.vendors,
    siteA: circuit.siteA,
    siteB: circuit.siteB,
    status: circuit.status,
    lengthM: circuit.lengthM,
    circuit: circuit.circuit,
    rowKey: `olo-circuit-${circuit.id}`,
});

export const toggleExpandedOloCircuitId = (
    expandedCircuitIds: number[],
    circuitId: number,
): number[] =>
    expandedCircuitIds.includes(circuitId)
        ? expandedCircuitIds.filter((id) => id !== circuitId)
        : [...expandedCircuitIds, circuitId];
