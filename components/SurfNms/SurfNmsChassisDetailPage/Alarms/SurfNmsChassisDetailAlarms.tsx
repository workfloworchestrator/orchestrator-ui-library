import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonEmpty } from '@elastic/eui';
import {
    ColumnType,
    WfoInsyncIcon,
    WfoRowContextMenu,
    WfoStatusColorField,
    WfoTable,
    WfoTableColumnConfig,
    WfoWrench,
    formatDate,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfAlarmBadgeBell } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/SurfAlarmBadgeBell';
import { getAlarmStyles } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/styles';
import { ZabbixAlarmsColumns } from '@/types';
import { getColorForState } from '@/utils/getColorForState';

interface SurfNmsChassisDetailAlarmsProps {
    alarms: ZabbixAlarmsColumns[];
    alarmsIsLoading?: boolean;
}

export const SurfNmsChassisDetailAlarms: FC<
    SurfNmsChassisDetailAlarmsProps
> = ({ alarms, alarmsIsLoading }) => {
    const { theme } = useOrchestratorTheme();
    const { zabbixAlarmColorMappings, alarmTableStyles } =
        getAlarmStyles(theme);
    const t = useTranslations('nms.chassis.detail.alarms');

    const AcknowledgeAlarmButton = () => {
        return (
            <EuiButtonEmpty
                color="text"
                iconType={() => (
                    <WfoWrench
                        width={16}
                        height={16}
                        color={theme.colors.text}
                    />
                )}
                onClick={() => {}}
            >
                {t('acknowledgeAlarm')}
            </EuiButtonEmpty>
        );
    };

    const tableColumns: WfoTableColumnConfig<ZabbixAlarmsColumns> = {
        statusColor: {
            columnType: ColumnType.CONTROL,
            disableDefaultCellStyle: true,
            width: '4px',
            renderControl: (row) => (
                <WfoStatusColorField
                    color={getColorForState(
                        zabbixAlarmColorMappings,
                        row.alarmSeverity,
                    )}
                />
            ),
        },
        alarmSeverity: {
            columnType: ColumnType.DATA,
            label: t('severity'),
            width: '70px',
            isSortable: true,
            renderData: (_, row) =>
                row ? <SurfAlarmBadgeBell alarm={row} /> : <></>,
        },
        acknowledged: {
            columnType: ColumnType.DATA,
            label: t('acknowledged'),
            width: '105px',
            isSortable: true,
            renderData: (value) => <WfoInsyncIcon inSync={value} />,
        },
        openSince: {
            columnType: ColumnType.DATA,
            label: t('openSince'),
            width: '200px',
            renderData: formatDate,
            renderTooltip: formatDate,
            isSortable: true,
        },
        problemDescription: {
            columnType: ColumnType.DATA,
            label: t('problemDescription'),
            width: '450px',
            isSortable: true,
        },
        note: {
            columnType: ColumnType.DATA,
            label: t('note'),
            width: '400px',
            isSortable: true,
        },
        maintenanceModeContextMenu: {
            columnType: ColumnType.CONTROL,
            width: '80px',
            renderControl: () => (
                <WfoRowContextMenu
                    items={[{ id: 0, content: <AcknowledgeAlarmButton /> }]}
                />
            ),
        },
    };

    return (
        <div css={alarmTableStyles}>
            <WfoTable
                data={alarms}
                isLoading={alarmsIsLoading}
                columnConfig={tableColumns}
            />
        </div>
    );
};
