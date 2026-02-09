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
        endDate: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3),
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 4),
        heading: 'Planned work - SNNP-94023',
        id: '6032d73a-dff7-4ff0-8dcf-a6dd48c1d6ee',
        impact: Impact.RESILIENCE_LOSS,
        startDate: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3),
        processState: 'Closed',
        updates: [],
        titleEn:
            'CONFIG - batch015, batch017, batch019 - JunOS 21.4R3-S4.9 Upgrade project',
        tags: ['Planned work', 'Resilience_loss'],
        urgency: 'high',
    },
    {
        category: PlannedWorkCategory.MALFUNCTION,
        endDate: null,
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 4),
        heading: 'Incident - SNTT-94732',
        id: '4f4fae29-ecfb-4df3-a368-2a51f3f9ebc4',
        impact: Impact.DOWN,
        startDate: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS - 5),
        processState: 'Closed',
        titleEn: 'Sample incident description',
        tags: ['Incident', 'Down'],
        urgency: 'high',
        updates: [],
    },
    {
        category: PlannedWorkCategory.MALFUNCTION,
        endDate: null,
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS + 3),
        heading: 'Incident - SNTT-66666',
        id: '4f4fae29-ecfb-4df3-a368-2a51f3f9ebc4',
        impact: Impact.DOWN,
        startDate: addDays(currentTime, 1),
        processState: 'Closed',
        titleEn: 'Sample incident start tomorrow',
        tags: ['Incident', 'Down'],
        urgency: 'high',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endDate: addDays(currentTime, 1),
        heading: 'Planned work - SNNP-94676',
        id: 'a42d3b08-230c-4512-ad9c-a8dbffa03a2d',
        impact: Impact.UNKNOWN,
        planTimestamp: currentTime.toISOString(),
        startDate: currentTime.toISOString(),
        processState: 'Aborted',
        titleEn: 'Sample planned work Start today, End tomorrow',
        tags: ['Planned work', 'Resilience_loss', 'Unknown'],
        urgency: 'high',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endDate: subtractDays(currentTime, 365 * 2),
        heading: 'Planned work - SNNP-97299',
        id: '62d119aa-c035-4258-9675-f8c26e412033',
        impact: Impact.UNKNOWN,
        planTimestamp: subtractDays(
            currentTime,
            365 * 2 + NUMBER_OF_UPCOMING_DAYS - 5,
        ),
        startDate: subtractDays(currentTime, 365 * 2 + 2),
        processState: 'Closed',
        titleEn: 'CONFIG - 2 Years AGO',
        tags: ['Planned work', 'Resilience_loss', 'Unknown'],
        urgency: 'high',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endDate: subtractDays(currentTime, 362),
        heading: 'Planned work - SNNP-97352',
        id: '39ac8462-0d93-4c30-85f2-373817863591',
        impact: Impact.UNKNOWN,
        planTimestamp: currentTime.toISOString(),
        startDate: subtractDays(currentTime, 364),
        processState: 'Closed',
        titleEn: 'almost 2 years',
        tags: ['Planned work', 'Resilience_loss', 'Unknown'],
        urgency: 'high',
        updates: [],
    },
    {
        category: PlannedWorkCategory.MALFUNCTION,
        endDate: subtractDays(currentTime, 362),
        heading: 'Incident - SNTT-96666',
        id: '39ac8462-0d93-4c30-85f2-373817863591',
        impact: Impact.DOWN,
        planTimestamp: currentTime.toISOString(),
        startDate: subtractDays(currentTime, 364),
        processState: 'Closed',
        titleEn: 'almost 2 years',
        tags: ['Incident', 'Down'],
        urgency: 'high',
        updates: [],
    },
    {
        category: PlannedWorkCategory.PLANNEDWORK,
        endDate: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 2),
        heading: 'Planned work - SNNP-96527',
        id: '7fb3ea40-7d4a-48bc-9786-d7c2581f9d76',
        impact: Impact.RESILIENCE_LOSS,
        planTimestamp: subtractDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3),
        startDate: addDays(currentTime, NUMBER_OF_UPCOMING_DAYS / 3),
        processState: 'Open',
        titleEn: 'INSTALL - [EN] Preventive maintenance ASD003A - 2024',
        tags: ['Planned work', 'Resilience_loss'],
        urgency: 'high',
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
