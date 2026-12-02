import React from 'react';

import { EuiSideNavItemType } from '@elastic/eui/src/components/side_nav/side_nav_types';
import { render, screen } from '@testing-library/react';

import { PolicyResource } from '@/configuration/policy-resources';

import { WfoSidebar } from './WfoSidebar';

const mockRouter = { pathname: '/' };
const mockIsAllowed = jest.fn<boolean, [string | undefined]>();

jest.mock('next/router', () => ({ useRouter: () => mockRouter }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

jest.mock('@/hooks', () => ({
  usePolicy: () => ({ isAllowed: mockIsAllowed }),
  useWithOrchestratorTheme: () => ({}),
}));

// The @/components barrel imports the whole component tree; only the pieces the sidebar uses are needed
jest.mock('@/components', () => ({
  menuItemIsAllowed: jest.requireActual('@/components/WfoPageTemplate/WfoSidebar/utils/menuItemIsAllowed')
    .menuItemIsAllowed,
  WfoMenuItemLink: jest.requireActual('@/components/WfoPageTemplate/WfoSidebar/WfoMenuLink').WfoMenuItemLink,
  WfoIsAllowedToRender: () => null,
}));
jest.mock('@/components/WfoStartButton/WfoStartWorkflowComboBox', () => ({
  WfoStartWorkflowButtonComboBox: () => null,
}));
jest.mock('./WfoCopyright', () => ({ WfoCopyright: () => null }));

// Renders the sidebar and returns the menu items it offers to apps through overrideMenuItems
const renderSidebar = (pathname: string) => {
  mockRouter.pathname = pathname;
  let menuItems: EuiSideNavItemType<object>[] = [];
  render(
    <WfoSidebar
      overrideMenuItems={(defaultMenuItems) => {
        menuItems = defaultMenuItems;
        return defaultMenuItems;
      }}
    />,
  );
  return menuItems;
};

const findMenuItem = (menuItems: EuiSideNavItemType<object>[], id: string) =>
  menuItems.find((menuItem) => menuItem.id === id);

describe('WfoSidebar', () => {
  beforeEach(() => {
    mockIsAllowed.mockReturnValue(true);
  });

  it.each(['/schedules', '/schedules/new'])(
    'selects only the main menu item whose path the page starts with (%s)',
    (pathname) => {
      const menuItems = renderSidebar(pathname);

      expect(findMenuItem(menuItems, 'schedules')?.isSelected).toBe(true);
      expect(findMenuItem(menuItems, 'tasks')?.isSelected).toBe(false);
    },
  );

  it('hides a main menu item when its navigation permission is denied', () => {
    mockIsAllowed.mockImplementation((resource) => resource !== PolicyResource.NAVIGATION_SCHEDULES);

    renderSidebar('/');

    expect(screen.queryByRole('link', { name: 'schedules' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'tasks' })).toBeInTheDocument();
  });
});
