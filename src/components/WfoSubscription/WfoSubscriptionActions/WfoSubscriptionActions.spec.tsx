import React from 'react';

import '@testing-library/jest-dom';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { SubscriptionActions } from '@/types';

import { WfoSubscriptionActions } from './WfoSubscriptionActions';
import { RUNNING_WORKFLOW_CLEAR_DELAY_MS } from './utils';

// The running process as the websocket-driven getSubscriptionRunningProcess query returns it
let mockRunningProcess: { workflowName: string } | null = null;
// Set: the items render like inside a table row's "..." menu. Undefined: the component has its own button and popover
let mockMenu: object | undefined = {};
let mockIsAllowed = true;
let mockIsSubscriptionActionsLoading = false;

const mockSubscriptionActions = {
  VALIDATE: [{ name: 'validate_l2vpn', description: 'Validate L2VPN' }],
  RECONCILE: [{ name: 'reconcile_l2vpn', description: 'Reconcile L2VPN' }],
  MODIFY: [{ name: 'modify_l2vpn', description: 'Modify L2VPN' }],
} as unknown as SubscriptionActions;

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
const mockRouterPush = jest.fn();
jest.mock('next/router', () => ({ useRouter: () => ({ push: mockRouterPush }) }));
jest.mock('@/components', () => ({
  PATH_START_NEW_TASK: '/tasks/new',
  PATH_START_NEW_WORKFLOW: '/workflows/new',
  PATH_SUBSCRIPTIONS: '/subscriptions',
  WfoInSyncField: () => null,
  useOptionalWfoMenu: () => mockMenu,
  flattenSubscriptionActionProps: () => ({}),
}));
jest.mock('@/components/WfoSubscription', () => ({
  getActionItemsByTarget: jest.requireActual('@/components/WfoSubscription/utils/utils').getActionItemsByTarget,
}));
jest.mock('@/components/WfoSubscription/WfoTargetTypeIcon', () => ({ WfoTargetTypeIcon: () => null }));
jest.mock('@/hooks', () => ({
  useOrchestratorTheme: () => ({ theme: { colors: {} } }),
  useWithOrchestratorTheme: () => ({}),
  usePolicy: () => ({ isAllowed: () => mockIsAllowed }),
  useCheckEngineStatus: () => ({ isEngineRunningNow: async () => true }),
}));
jest.mock('@/icons', () => ({ WfoXCircleFill: () => null }));
jest.mock('@/icons/WfoDotsHorizontal', () => ({ WfoDotsHorizontal: () => null }));
jest.mock('@/rtk', () => ({
  useGetSubscriptionActionsQuery: () => ({
    data: mockSubscriptionActions,
    isLoading: mockIsSubscriptionActionsLoading,
  }),
  useGetSubscriptionDetailQuery: () => ({ data: { subscription: {} }, isLoading: false }),
  useStartSubscriptionProcessWithOptimisticUpdateMutation: () => [jest.fn()],
  useGetSubscriptionRunningProcessQuery: () => ({
    currentData: { runningProcess: mockRunningProcess },
    isLoading: false,
  }),
}));

const getRunningProcess = (workflowName: string) => ({ workflowName });

// EuiContextMenuItem renders through EuiListItemLayout, which marks a disabled item with aria-disabled
const getMenuItem = (description: string) => {
  const menuItem = screen.getByText(description).closest<HTMLElement>('[data-test-subj="euiListItemLayout"]');
  if (!menuItem) throw new Error(`No menu item for ${description}`);
  return menuItem;
};

const hasSpinner = (description: string) => within(getMenuItem(description)).queryByRole('progressbar') !== null;
const isDisabled = (description: string) => getMenuItem(description).getAttribute('aria-disabled') === 'true';

describe('WfoSubscriptionActions', () => {
  beforeEach(() => {
    mockRouterPush.mockClear();
    mockRunningProcess = null;
    mockMenu = {};
    mockIsAllowed = true;
    mockIsSubscriptionActionsLoading = false;
  });

  it('shows no spinners and enables validate and reconcile when no process runs', () => {
    render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

    expect(hasSpinner('Validate L2VPN')).toBe(false);
    expect(hasSpinner('Reconcile L2VPN')).toBe(false);
    expect(isDisabled('Validate L2VPN')).toBe(false);
    expect(isDisabled('Reconcile L2VPN')).toBe(false);
  });

  it('shows a spinner on validate and disables reconcile without a spinner while validate runs', () => {
    mockRunningProcess = getRunningProcess('validate_l2vpn');

    render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

    expect(hasSpinner('Validate L2VPN')).toBe(true);
    expect(hasSpinner('Reconcile L2VPN')).toBe(false);
    expect(isDisabled('Reconcile L2VPN')).toBe(true);
  });

  it('shows a spinner on reconcile and disables validate without a spinner while reconcile runs', () => {
    mockRunningProcess = getRunningProcess('reconcile_l2vpn');

    render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

    expect(hasSpinner('Reconcile L2VPN')).toBe(true);
    expect(hasSpinner('Validate L2VPN')).toBe(false);
    expect(isDisabled('Validate L2VPN')).toBe(true);
  });

  it('disables validate and reconcile without spinners while another workflow runs', () => {
    mockRunningProcess = getRunningProcess('modify_l2vpn');

    render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

    expect(hasSpinner('Validate L2VPN')).toBe(false);
    expect(hasSpinner('Reconcile L2VPN')).toBe(false);
    expect(isDisabled('Validate L2VPN')).toBe(true);
    expect(isDisabled('Reconcile L2VPN')).toBe(true);
  });

  describe('with its own popover', () => {
    beforeEach(() => {
      mockMenu = undefined;
    });

    it('opens the actions from the button and closes them on Escape', async () => {
      const user = userEvent.setup();
      render(<WfoSubscriptionActions subscriptionId="subscription-id" />);
      expect(screen.queryByText('Modify L2VPN')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'actions' }));
      const popup = await screen.findByRole('dialog', { name: 'actions' });
      expect(within(popup).getByText('Modify L2VPN')).toBeInTheDocument();
      expect(within(popup).getByText('Validate L2VPN')).toBeInTheDocument();

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('closes when an action is chosen', async () => {
      const user = userEvent.setup();
      render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

      await user.click(screen.getByRole('button', { name: 'actions' }));
      await user.click(await screen.findByText('Modify L2VPN'));

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(mockRouterPush).toHaveBeenCalledWith({
        pathname: '/workflows/new/modify_l2vpn',
        query: { subscriptionId: 'subscription-id' },
      });
    });

    it('starts an action with the keyboard', async () => {
      const user = userEvent.setup();
      render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

      await user.click(screen.getByRole('button', { name: 'actions' }));
      const modifyButton = await screen.findByRole('button', { name: 'Modify L2VPN' });
      modifyButton.focus();
      await user.keyboard('{Enter}');

      await waitFor(() =>
        expect(mockRouterPush).toHaveBeenCalledWith(
          expect.objectContaining({ pathname: '/workflows/new/modify_l2vpn' }),
        ),
      );
    });

    it('shows a spinner instead of the actions while they load', async () => {
      mockIsSubscriptionActionsLoading = true;
      const user = userEvent.setup();
      render(<WfoSubscriptionActions subscriptionId="subscription-id" />);

      await user.click(screen.getByRole('button', { name: 'actions' }));

      const popup = await screen.findByRole('dialog', { name: 'actions' });
      expect(within(popup).getByRole('progressbar')).toBeInTheDocument();
      expect(within(popup).queryByText('Modify L2VPN')).not.toBeInTheDocument();
    });

    it('disables the button and explains why when no action is allowed', async () => {
      mockIsAllowed = false;
      const user = userEvent.setup();
      render(<WfoSubscriptionActions subscriptionId="subscription-id" />);
      const actionsButton = screen.getByRole('button', { name: 'actions' });

      expect(actionsButton).toBeDisabled();
      // A disabled button gets no pointer events: the tooltip listens on the wrapper around it
      await user.hover(actionsButton.parentElement as HTMLElement);
      expect(await screen.findByText('noAllowedActions')).toBeInTheDocument();
    });

    it('opens from the row button in compact mode', async () => {
      const user = userEvent.setup();
      render(<WfoSubscriptionActions subscriptionId="subscription-id" compactMode />);

      await user.click(screen.getByRole('button', { name: 'Row context menu' }));

      const popup = await screen.findByRole('dialog', { name: 'actions' });
      expect(within(popup).getByText('Validate L2VPN')).toBeInTheDocument();
      expect(within(popup).queryByText('Modify L2VPN')).not.toBeInTheDocument();
    });
  });

  describe('while the menu stays open', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    const renderMenu = () => render(<WfoSubscriptionActions subscriptionId="subscription-id" />);
    const passTime = (milliseconds: number) => act(() => jest.advanceTimersByTime(milliseconds));

    it('shows a process that starts right away and clears it a second after it finished', () => {
      const { rerender } = renderMenu();
      expect(hasSpinner('Validate L2VPN')).toBe(false);

      // The websocket refetched the running process (or the start updated it optimistically)
      mockRunningProcess = getRunningProcess('validate_l2vpn');
      rerender(<WfoSubscriptionActions subscriptionId="subscription-id" />);
      expect(hasSpinner('Validate L2VPN')).toBe(true);
      expect(isDisabled('Reconcile L2VPN')).toBe(true);

      // The validate has finished: it keeps showing for a second
      mockRunningProcess = null;
      rerender(<WfoSubscriptionActions subscriptionId="subscription-id" />);
      passTime(RUNNING_WORKFLOW_CLEAR_DELAY_MS - 1);
      expect(hasSpinner('Validate L2VPN')).toBe(true);
      expect(isDisabled('Reconcile L2VPN')).toBe(true);

      passTime(1);
      expect(hasSpinner('Validate L2VPN')).toBe(false);
      expect(isDisabled('Validate L2VPN')).toBe(false);
      expect(isDisabled('Reconcile L2VPN')).toBe(false);
    });

    it('keeps the spinner through a gap shorter than a second between refetches', () => {
      mockRunningProcess = getRunningProcess('validate_l2vpn');
      const { rerender } = renderMenu();

      // A refetch briefly doesn't report the process, like right after a start
      mockRunningProcess = null;
      rerender(<WfoSubscriptionActions subscriptionId="subscription-id" />);
      passTime(RUNNING_WORKFLOW_CLEAR_DELAY_MS / 2);
      expect(hasSpinner('Validate L2VPN')).toBe(true);
      expect(isDisabled('Reconcile L2VPN')).toBe(true);

      mockRunningProcess = getRunningProcess('validate_l2vpn');
      rerender(<WfoSubscriptionActions subscriptionId="subscription-id" />);
      passTime(RUNNING_WORKFLOW_CLEAR_DELAY_MS);

      expect(hasSpinner('Validate L2VPN')).toBe(true);
      expect(isDisabled('Reconcile L2VPN')).toBe(true);
    });

    it('keeps the same spinner running when a websocket update re-renders the menu', () => {
      mockRunningProcess = getRunningProcess('validate_l2vpn');
      const { rerender } = renderMenu();
      const spinner = within(getMenuItem('Validate L2VPN')).getByRole('progressbar');

      rerender(<WfoSubscriptionActions subscriptionId="subscription-id" />);

      // A remounted spinner would restart its animation, which shows as a flicker
      expect(within(getMenuItem('Validate L2VPN')).getByRole('progressbar')).toBe(spinner);
    });
  });
});
