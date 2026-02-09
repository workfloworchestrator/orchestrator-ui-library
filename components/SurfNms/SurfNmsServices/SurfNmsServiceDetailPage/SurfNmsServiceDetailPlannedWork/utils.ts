import { parseDate } from '@orchestrator-ui/orchestrator-ui-components';

import { NmsPlannedWork } from '@/rtk/endpoints/nmsServicePlannedWork';
import { GroupedPlannedWork, ServiceTicketProcessState } from '@/types';

export const NUMBER_OF_UPCOMING_DAYS = 7;
const ACTUAL_WORK_HOURS_AFTER_NOW = 24;
const ACTUAL_WORK_HOURS_BEFORE_NOW = 24;

const actualWorkStartTime = new Date(
    Date.now() - ACTUAL_WORK_HOURS_BEFORE_NOW * 60 * 60 * 1000,
);
const actualWorkEndTime = new Date(
    Date.now() + ACTUAL_WORK_HOURS_AFTER_NOW * 60 * 60 * 1000,
);
const upcomingDays = new Date(
    Date.now() + NUMBER_OF_UPCOMING_DAYS * 24 * 60 * 60 * 1000,
);
const lastYear = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);

export const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result.toISOString();
};

export const subtractDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result.toISOString();
};

export const currentTime = new Date();

const isOverlap = (
    startTimestamp: Date,
    endTimestamp: Date,
    actualWorkRangeStart: Date,
    actualWorkRangeEnd: Date,
) => {
    return (
        startTimestamp <= actualWorkRangeEnd &&
        endTimestamp >= actualWorkRangeStart
    );
};

export const nmsPlannedWorkGroupMapper = (
    nmsPlannedWorks: NmsPlannedWork[],
): GroupedPlannedWork => {
    return nmsPlannedWorks
        .filter(
            (work) =>
                work.processState.toLowerCase() !==
                ServiceTicketProcessState.ABORTED,
        )
        .reduce(
            (acc: GroupedPlannedWork, item: NmsPlannedWork) => {
                const startTime = new Date(item.startDate);
                const endTime = parseDate(item.endDate);

                if (
                    isOverlap(
                        startTime,
                        endTime || actualWorkEndTime,
                        actualWorkStartTime,
                        actualWorkEndTime,
                    )
                ) {
                    acc.actualWork.push(item);
                } else if (
                    startTime > actualWorkEndTime &&
                    startTime < upcomingDays
                ) {
                    acc.upcomingWork.push(item);
                } else if (startTime > lastYear && startTime < upcomingDays) {
                    acc.pastWork.push(item);
                }

                return acc;
            },
            { actualWork: [], upcomingWork: [], pastWork: [] },
        );
};
