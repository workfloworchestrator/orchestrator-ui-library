import { PATH_START } from '@orchestrator-ui/orchestrator-ui-components';

import { getFirstHref } from '@/components/SurfPageTemplate/utils';

describe('getFirstHref', () => {
    test('returns href of the first item without sub-items', () => {
        const menuItem = {
            name: 'Parent',
            id: 'parent',
            href: '/parent',
            items: [
                { name: 'Child 1', id: 1, href: '/parent/child1' },
                { name: 'Child 2', id: 2, href: '/parent/child2' },
            ],
        };
        const result = getFirstHref(menuItem);
        expect(result).toBe('/parent/child1');
    });

    test('returns href of the item itself if it has no sub-items', () => {
        const menuItem = {
            name: 'Single Item',
            id: 'single-item',
            href: '/single-item',
        };
        const result = getFirstHref(menuItem);
        expect(result).toBe('/single-item');
    });

    test('returns href from nested items', () => {
        const menuItem = {
            name: 'Parent',
            id: 'parent',
            href: '/parent',
            items: [
                {
                    name: 'Nested Parent',
                    id: 'nested-parent',
                    href: '/nested-parent',
                    items: [
                        {
                            name: 'Nested Child',
                            id: 'nested-child',
                            href: '/nested-child',
                        },
                    ],
                },
            ],
        };
        const result = getFirstHref(menuItem);
        expect(result).toBe('/nested-child');
    });

    test('returns PATH_START if no items have href', () => {
        const menuItem = {
            name: 'Parent',
            id: 'parent',
            href: '/parent',
            items: [
                { name: 'Child 1', id: 'child-1' },
                { name: 'Child 2', id: 'child-2' },
            ],
        };
        const result = getFirstHref(menuItem);
        expect(result).toBe(PATH_START);
    });
});
