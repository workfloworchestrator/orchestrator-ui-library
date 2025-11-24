import {
    NUMBER_OF_UPCOMING_DAYS,
    addDays,
    currentTime,
    nmsPlannedWorkGroupMapper,
    subtractDays,
} from '@/components';
import { PlannedWorkCategory } from '@/rtk/endpoints/nmsServicePlannedWork';
import { Impact } from '@/types';

export const testData = [
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3), // Ends in 5 days from currentTime
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 4), // Planned 10 days before currentTime
        heading: 'Planned work - SNNP-94023',
        id: '6032d73a-dff7-4ff0-8dcf-a6dd48c1d6ee',
        impact: Impact.RESILIENCE_LOSS,
        startTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3), // Started 5 days ago
        status: 'Closed',
        updates: [],
        summary:
            'CONFIG - batch015, batch017, batch019 - JunOS 21.4R3-S4.9 Upgrade project',
        tags: ['Planned work', 'Resilience_loss'],
        urgency: 'HIGH',
    },
    {
        category: PlannedWorkCategory.MALFUNCTION,
        endTimestamp: null,
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 4),
        heading: 'Incident - SNTT-94732',
        id: '4f4fae29-ecfb-4df3-a368-2a51f3f9ebc4',
        impact: Impact.DOWN,
        startTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 5),
        status: 'Closed',
        summary: 'Sample incident description',
        tags: ['Incident', 'Down'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.MALFUNCTION,
        endTimestamp: null,
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS + 3),
        heading: 'Incident - SNTT-66666',
        id: '4f4fae29-ecfb-4df3-a368-2a51f3f9ebc4',
        impact: Impact.DOWN,
        startTimestamp: addDays(currentTime, 1), // Starts tomorrow
        status: 'Closed',
        summary: 'Sample incident start tomorrow',
        tags: ['Incident', 'Down'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: addDays(currentTime, 1), // Ends tomorrow
        heading: 'Planned work - SNNP-94676',
        id: 'a42d3b08-230c-4512-ad9c-a8dbffa03a2d',
        impact: Impact.UNKNOWN,
        planTimestamp: currentTime.toISOString(), // Planned today
        startTimestamp: currentTime.toISOString(), // Starts today
        status: 'Aborted',
        summary: 'Sample planned work Start today, End tomorrow',
        tags: ['Planned work', 'Resilience_loss', 'Unknown'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: subtractDays(currentTime, 365 * 2), // End two years ago
        heading: 'Planned work - SNNP-97299',
        id: '62d119aa-c035-4258-9675-f8c26e412033',
        impact: Impact.UNKNOWN,
        planTimestamp: subtractDays(
            currentTime,
            365 * 2 + NUMBER_OF_UPCOMING_DAYS - 5,
        ), // Planned two years and 9 days ago
        startTimestamp: subtractDays(currentTime, 365 * 2 + 2), // Started two years and 2 days ago
        status: 'Closed',
        summary: 'CONFIG - 2 Years AGO',
        tags: ['Planned work', 'Resilience_loss', 'Unknown'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: subtractDays(currentTime, 362), // End two years ago
        heading: 'Planned work - SNNP-97352',
        id: '39ac8462-0d93-4c30-85f2-373817863591',
        impact: Impact.UNKNOWN,
        planTimestamp: currentTime.toISOString(),
        startTimestamp: subtractDays(currentTime, 364), // End two years ago
        status: 'Closed',
        summary: 'almost 2 years',
        tags: ['Planned work', 'Resilience_loss', 'Unknown'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.MALFUNCTION,
        endTimestamp: subtractDays(currentTime, 362), // End two years ago
        heading: 'Incident - SNTT-96666',
        id: '39ac8462-0d93-4c30-85f2-373817863591',
        impact: Impact.DOWN,
        planTimestamp: currentTime.toISOString(),
        startTimestamp: subtractDays(currentTime, 364), // End two years ago
        status: 'Closed',
        summary: 'almost 2 years',
        tags: ['Incident', 'Down'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 2), // Ends in a week
        heading: 'Planned work - SNNP-96527',
        id: '7fb3ea40-7d4a-48bc-9786-d7c2581f9d76',
        impact: Impact.RESILIENCE_LOSS,
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3), // Planned 5 days ago
        startTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3), // Starts in 5 days
        status: 'Open',
        summary: 'INSTALL - [EN] Preventive maintenance ASD003A - 2024',
        tags: ['Planned work', 'Resilience_loss'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS + 6), // Ends 20 days from currentTime
        heading: 'Planned work - SNNP-94676',
        id: 'a42d3b08-230c-4512-ad9c-a8dbffa03a2d',
        impact: Impact.RESILIENCE_LOSS,
        planTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 4),
        startTimestamp: addDays(currentTime, 1), // Starts tomorrow
        status: 'Closed',
        summary: 'Sample planned work Start tomorrow, End in 20 days',
        tags: ['Planned work', 'Resilience_loss'],
        urgency: 'HIGH',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS + 8), // Ends 22 days from currentTime
        heading: 'Planned work - SNNP-141414',
        id: 'a42d3b08-230c-4512-ad9c-a8dbffa03a2d',
        impact: Impact.RESILIENCE_LOSS,
        planTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS + 1),
        startTimestamp: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS + 1), // Starts after 15 days
        status: 'Closed',
        summary: 'Planned work after 15 days',
        tags: ['Planned work', 'Resilience_loss'],
        urgency: 'HIGH',
        updates: [],
    },
];

describe.skip('nmsPlannedWorkGroupMapper', () => {
    it('should categorize actual work correctly', () => {
        const result = nmsPlannedWorkGroupMapper(testData);

        expect(result.actualWork).toHaveLength(4); // Adjust based on your expectations
        expect(result.actualWork).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    heading: 'Planned work - SNNP-94676',
                }), // Modify as needed
                expect.objectContaining({ heading: 'Incident - SNTT-94732' }), // Modify as needed
            ]),
        );
    });

    it('should categorize upcoming work correctly', () => {
        const result = nmsPlannedWorkGroupMapper(testData);

        expect(result.upcomingWork).toHaveLength(1);
        expect(result.upcomingWork).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    heading: 'Planned work - SNNP-96527',
                }), // Modify as needed
            ]),
        );
    });

    it('should categorize past work correctly', () => {
        const result = nmsPlannedWorkGroupMapper(testData);

        expect(result.pastWork).toHaveLength(2);
        expect(result.pastWork).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    heading: 'Planned work - SNNP-97352',
                }),
                expect.objectContaining({ heading: 'Incident - SNTT-96666' }),
            ]),
        );
    });
});
