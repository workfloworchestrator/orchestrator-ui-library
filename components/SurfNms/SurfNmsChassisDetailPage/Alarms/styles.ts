import { EuiThemeComputed } from '@elastic/eui/src/services/theme/types';

import {
    majorSeverityColor,
    nonSevereLevels,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/utils';
import { AlarmServerity } from '@/types';
import { ColorMappings } from '@/utils';

export const getAlarmStyles = (theme: EuiThemeComputed) => {
    const alarmIcon = {
        height: theme.size.xl,
        width: theme.size.xl,
        alignItems: 'center',
        display: 'flex',
        justifyContent: 'center',
        borderRadius: theme.size.l,
        border: `${theme.size.xxs} solid ${theme.colors.emptyShade}`,
    };

    const extraIconStyles = {
        transform: 'translate(-14px, -6px)',
        width: `${theme.base}`,
    };

    const alarmTableStyles = {
        paddingTop: theme.base * 3 - 4,
    };

    const zabbixAlarmColorMappings: ColorMappings<AlarmServerity> = {
        [theme.colors.danger]: [AlarmServerity.DISASTER],
        [majorSeverityColor]: [AlarmServerity.HIGH],
        [theme.colors.warning]: [AlarmServerity.AVERAGE],
        [theme.colors.mediumShade]: nonSevereLevels,
    };

    return {
        zabbixAlarmColorMappings,
        extraIconStyles,
        alarmIcon,
        alarmTableStyles,
    };
};
