import type { GnmiMessage } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsServiceStatus } from '@/types';

import {
    isAggregationPort,
    mergePortsWithStatus,
    normalizePortName,
} from './utils';

describe('isAggregationPort', () => {
    it.each([
        ['AE20', true],
        ['ae0', true],
        [' Ae21 ', true],
        ['0/1/0', false],
        ['et-0/1/0', false],
        ['IRB', false],
        ['', false],
    ])('treats %p as aggregation port: %p', (portName, expected) => {
        expect(isAggregationPort(portName)).toBe(expected);
    });
});

describe('normalizePortName', () => {
    it.each([
        [undefined, ''],
        ['AE20', 'ae20'],
        [' XE-0/1/0 ', '0/1/0'],
        ['FPC0:PIC1:PORT0', '0/1/0'],
        ['FPC12:PIC3:PORT45:Xcvr0', '12/3/45'],
    ])('normalizes %p to %p', (name, expected) => {
        expect(normalizePortName(name)).toBe(expected);
    });
});

describe('mergePortsWithStatus', () => {
    it('keeps similar physical ports and aggregates independent and empty names unknown', () => {
        const ports = [
            { port: '0/1/0' },
            { port: '0/1/01' },
            { port: 'AE2' },
            { port: 'AE20' },
            { port: '' },
        ];
        const metrics: GnmiMessage[] = [
            {
                interface: 'et-0/1/0',
                type: 'oper-status',
                value: NmsServiceStatus.UP,
                datetime: '',
                timestamp: 1,
            },
            {
                interface: '0/1/01',
                type: 'oper-status',
                value: NmsServiceStatus.DOWN,
                datetime: '',
                timestamp: 1,
            },
            {
                interface: 'ae20',
                type: 'oper-status',
                value: NmsServiceStatus.UP,
                datetime: '',
                timestamp: 1,
            },
        ];

        const result = mergePortsWithStatus(
            ports,
            metrics,
            [],
            [],
            (port) => port.port,
        );

        expect(result.map((port) => port.status.operationalStatus)).toEqual([
            NmsServiceStatus.UP,
            NmsServiceStatus.DOWN,
            undefined,
            NmsServiceStatus.UP,
            undefined,
        ]);
    });

    it('shares the newest normalized status and physical power values for repeated interfaces', () => {
        const ports = [{ port: '0/1/0' }, { port: 'XE-0/1/0' }];
        const metrics: GnmiMessage[] = [
            {
                interface: 'xe-0/1/0',
                type: 'oper-status',
                value: NmsServiceStatus.UP,
                datetime: '',
                timestamp: 1,
            },
            {
                interface: '0/1/0',
                type: 'oper-status',
                value: NmsServiceStatus.DOWN,
                datetime: '',
                timestamp: 2,
            },
        ];
        const power: GnmiMessage[] = [
            {
                interface: '',
                component: 'FPC0:PIC1:PORT0:Xcvr0',
                type: 'tx',
                value: '-2.5' as NmsServiceStatus,
                datetime: '',
                timestamp: 2,
            },
        ];

        const result = mergePortsWithStatus(
            ports,
            metrics,
            power,
            [],
            (port) => port.port,
        );

        expect(result[0].status.operationalStatus).toBe(NmsServiceStatus.DOWN);
        expect(result[0].status.txPower).toBe(-2.5);
        expect(result[1].status).toBe(result[0].status);
    });
});
