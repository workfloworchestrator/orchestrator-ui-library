import { GnmiPortStatusMessage } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsPortTableColumns, NmsServiceStatus } from '@/types';

export function mergePortsWithStatus(
    ports: NmsPortTableColumns[],
    portStatuses: GnmiPortStatusMessage[],
): NmsPortTableColumns[] {
    return ports.map((port) => {
        const filtered = portStatuses.filter((portStatus) =>
            portStatus.interface.includes(port.port),
        );

        const getByType = (type: string): GnmiPortStatusMessage | undefined => {
            return filtered.find((portStatus) => portStatus.type === type);
        };

        const latestAdminStatus = getByType('admin-status');
        const latestOperationalStatus = getByType('oper-status');

        return {
            ...port,
            status: {
                adminStatus:
                    latestAdminStatus?.value ?? NmsServiceStatus.NOT_AVAILABLE,
                operationalStatus:
                    latestOperationalStatus?.value ??
                    NmsServiceStatus.NOT_AVAILABLE,
            },
        };
    });
}
