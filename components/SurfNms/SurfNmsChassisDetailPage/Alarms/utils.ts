import { ZabbixAlarm } from '@/rtk/endpoints/zabbixAlarms';
import { AlarmServerity, ZabbixAlarmsColumns } from '@/types';

export const nonSevereLevels = [
    AlarmServerity.WARNING,
    AlarmServerity.INFORMATION,
    AlarmServerity.NOT_CLASSIFIED,
];
export const majorSeverityColor = '#ff8800';

export const severityMap: Record<string, AlarmServerity> = {
    '0': AlarmServerity.NOT_CLASSIFIED,
    '1': AlarmServerity.INFORMATION,
    '2': AlarmServerity.WARNING,
    '3': AlarmServerity.AVERAGE,
    '4': AlarmServerity.HIGH,
    '5': AlarmServerity.DISASTER,
};

export const mapZabbixAlarmsToColumns = (
    alarms: ZabbixAlarm[],
): ZabbixAlarmsColumns[] => {
    return alarms.map((alarm) => ({
        alarmSeverity:
            severityMap[alarm.severity] || AlarmServerity.NOT_CLASSIFIED,
        acknowledged: alarm.acknowledged === '1',
        openSince: new Date(Number(alarm.clock) * 1000).toString(),
        problemDescription: alarm.name || '',
        note: alarm.opdata || '',
        interface: alarm.tags.find((tag) => tag.tag === 'interface')?.value,
    }));
};
