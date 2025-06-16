import { parseDateToLocaleDateTimeString } from '@orchestrator-ui/orchestrator-ui-components';

import {
    mapZabbixAlarmsToColumns,
    severityMap,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms';
import { ZabbixAlarm } from '@/rtk/endpoints/zabbixAlarms';
import { AlarmServerity } from '@/types';

export const mockZabbixAlarms: ZabbixAlarm[] = [
    {
        severity: '2',
        eventid: '1',
        name: 'Link down - interface xe-1/0/1 bla bla bla',
        source: '0',
        object: '0',
        objectid: '1',
        clock: '1680651200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '0',
        cause_eventid: '0',
        opdata: '',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/0/1' }],
    },
    {
        severity: '4',
        eventid: '2',
        name: 'Link down - interface xe-1/0/2 bla bla bla',
        source: '0',
        object: '0',
        objectid: '2',
        clock: '1680831200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '0',
        cause_eventid: '0',
        opdata: '',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/0/2' }],
    },
    {
        severity: '3',
        eventid: '3',
        name: 'Link down - interface xe-1/0/3 bla bla bla',
        source: '0',
        object: '0',
        objectid: '3',
        clock: '1730851200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '0',
        cause_eventid: '0',
        opdata: '',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/0/3' }],
    },
    {
        severity: '1',
        eventid: '4',
        name: 'Link down - interface xe-1/0/4 bla bla bla',
        source: '0',
        object: '0',
        objectid: '4',
        clock: '1730851200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '0',
        cause_eventid: '0',
        opdata: '',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/0/4' }],
    },
    {
        severity: '0',
        eventid: '5',
        name: 'Link down - interface xe-1/0/5 bla bla bla',
        source: '0',
        object: '0',
        objectid: '5',
        clock: '1730851200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '0',
        cause_eventid: '0',
        opdata: '',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/0/5' }],
    },
    {
        severity: '2',
        eventid: '6',
        name: 'Link down - interface xe-1/0/6 bla bla bla',
        source: '0',
        object: '0',
        objectid: '6',
        clock: '1730851200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '1',
        cause_eventid: '0',
        opdata: '',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/0/6' }],
    },
    {
        severity: '5',
        eventid: '7',
        name: 'Link down - interface xe-1/2/0 bla bla bla',
        source: '0',
        object: '0',
        objectid: '7',
        clock: '1730851200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '1',
        cause_eventid: '0',
        opdata: 'Auto acknowledged by planned work SNNP-58926',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/2/0' }],
    },
    {
        severity: '4',
        eventid: '8',
        name: 'Link down - interface xe-1/2/1 bla bla bla',
        source: '0',
        object: '0',
        objectid: '8',
        clock: '1730861200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '1',
        cause_eventid: '0',
        opdata: 'Auto acknowledged by planned work SNNP-58926',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/2/1' }],
    },
    {
        severity: '4',
        eventid: '9',
        name: 'Link down - interface xe-1/2/2 bla bla bla',
        source: '0',
        object: '0',
        objectid: '9',
        clock: '1730951200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '1',
        cause_eventid: '0',
        opdata: 'Auto acknowledged by planned work SNNP-58926',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/2/2' }],
    },
    {
        severity: '2',
        eventid: '10',
        name: 'Link down - interface xe-1/2/8 bla bla bla',
        source: '0',
        object: '0',
        objectid: '10',
        clock: '1740951200',
        ns: '0',
        rClock: '0',
        r_eventid: '0',
        rNs: '0',
        correlationid: '0',
        userid: '0',
        acknowledged: '1',
        cause_eventid: '0',
        opdata: 'Waiting for customer - see Jira SNTT-83300',
        suppressed: '0',
        urls: [''],
        tags: [{ tag: 'interface', value: '1/2/8' }],
    },
];

describe('mapZabbixAlarmsToColumns', () => {
    it('should map all alarms to correct column format', () => {
        const result = mapZabbixAlarmsToColumns(mockZabbixAlarms);

        expect(result).toHaveLength(mockZabbixAlarms.length);

        result.forEach((mappedAlarm, index) => {
            const source = mockZabbixAlarms[index];

            // Severity mapping check
            expect(mappedAlarm.alarmSeverity).toBe(
                severityMap[source.severity] || AlarmServerity.NOT_CLASSIFIED,
            );

            // Acknowledged flag check
            expect(mappedAlarm.acknowledged).toBe(source.acknowledged === '1');

            // Date conversion check
            const expectedIso = parseDateToLocaleDateTimeString(
                new Date(Number(source.clock) * 1000),
            );
            expect(mappedAlarm.openSince).toBe(expectedIso);

            // Description and note
            expect(mappedAlarm.problemDescription).toBe(source.name);
            expect(mappedAlarm.note).toBe(source.opdata || '');
        });
    });

    it('should default to NOT_CLASSIFIED if severity is unknown', () => {
        const unknownSeverityAlarm = {
            ...mockZabbixAlarms[0],
            severity: '99', // not in severityMap
        };
        const result = mapZabbixAlarmsToColumns([unknownSeverityAlarm]);
        expect(result[0].alarmSeverity).toBe(AlarmServerity.NOT_CLASSIFIED);
    });

    it('should mark acknowledged alarms correctly', () => {
        const acknowledgedAlarms = mockZabbixAlarms.filter(
            (a) => a.acknowledged === '1',
        );
        const result = mapZabbixAlarmsToColumns(acknowledgedAlarms);
        result.forEach((alarm) => expect(alarm.acknowledged).toBe(true));
    });

    it('should fill note with empty string if opdata is missing', () => {
        const alarmWithoutOpdata = {
            ...mockZabbixAlarms[0],
            opdata: '',
        };
        const result = mapZabbixAlarmsToColumns([alarmWithoutOpdata]);
        expect(result[0].note).toBe('');
    });
});
