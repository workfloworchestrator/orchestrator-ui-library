import {
    mapOloCircuitToTableRow,
    toggleExpandedOloCircuitId,
} from './fiberListUtils';

describe('mapOloCircuitToTableRow', () => {
    it('keeps the GraphQL field names in the table row', () => {
        expect(
            mapOloCircuitToTableRow({
                id: 1,
                name: 'AMS-UTR-001',
                corelinkCount: 2,
                corelinks: [
                    {
                        subscriptionId: 'service-1',
                        description: 'Corelink one',
                        maintenanceMode: false,
                    },
                ],
                vendors: ['Vendor A'],
                siteA: 'Amsterdam',
                siteB: 'Utrecht',
                status: 'in_service',
                lengthM: 42000,
                circuitId: 9,
                circuit: 'CIR-1',
            }),
        ).toEqual({
            id: 1,
            name: 'AMS-UTR-001',
            corelinkCount: 2,
            corelinks: [
                {
                    subscriptionId: 'service-1',
                    description: 'Corelink one',
                    maintenanceMode: false,
                },
            ],
            vendors: ['Vendor A'],
            siteA: 'Amsterdam',
            siteB: 'Utrecht',
            status: 'in_service',
            lengthM: 42000,
            circuit: 'CIR-1',
            rowKey: 'olo-circuit-1',
        });
    });
});

describe('toggleExpandedOloCircuitId', () => {
    it('returns a new expanded-id list when adding and removing a circuit', () => {
        const expandedCircuitIds = [1, 3];

        expect(toggleExpandedOloCircuitId(expandedCircuitIds, 2)).toEqual([
            1, 3, 2,
        ]);
        expect(toggleExpandedOloCircuitId(expandedCircuitIds, 3)).toEqual([1]);
        expect(expandedCircuitIds).toEqual([1, 3]);
    });
});
