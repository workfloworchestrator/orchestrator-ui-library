import React from 'react';

import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { WfoAgentChat } from './WfoAgentChat';
import { WfoAgentAsk, WfoAgentPageProvider, useWfoAgentPage } from './WfoAgentPageContext';
import { WfoAskAgentButton } from './WfoAskAgentButton';
import { WfoAgentPage, toWfoPageContext } from './pageContext';

const config: { orchestratorAgentUrl?: string; orchestratorAgentPageContext?: boolean } = {};
const session: { accessToken?: string } | null = { accessToken: 'token-1' };
const theme = { colors: { primary: '#0077c8', textPrimary: '#0067ac', header: '#04385f' } };
let isDarkModeActive = false;

jest.mock('@/hooks', () => ({
  useGetOrchestratorConfig: () => config,
  useWfoSession: () => ({ session }),
  useOrchestratorTheme: () => ({ theme, isDarkModeActive }),
}));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

type ChatProps = {
  agentUrl: string;
  token?: string;
  theme?: string;
  colors?: { accent?: string; mark?: string };
  context?: { description: string; value: string }[];
  ask?: WfoAgentAsk;
  actions?: { id: string; label: string; text: string }[];
};
// The props the popup got last
let chatProps: ChatProps | undefined;

// The popup itself is the package's; here it is a marker that shows what it was given.
jest.mock('next/dynamic', () => ({
  __esModule: true,
  default: () => (props: ChatProps) => {
    chatProps = props;
    return (
      <div
        data-testid="wfo-chat"
        data-agent-url={props.agentUrl}
        data-token={props.token}
        data-theme={props.theme}
        data-accent={props.colors?.accent}
        data-mark={props.colors?.mark}
      />
    );
  },
}));

const subscriptionPage: WfoAgentPage = {
  page: 'subscription',
  focus: { kind: 'SUBSCRIPTION', id: '0b6e8c4e-6f3f-4a8b-9d8e-0b1a2c3d4e5f' },
};
const startFormPage: WfoAgentPage = { page: 'new_workflow', form: { workflow: 'modify_note' } };

const PublishingPage = ({ page }: { page?: WfoAgentPage }) => {
  useWfoAgentPage(page);
  return (
    <>
      <WfoAskAgentButton />
      <WfoAskAgentButton textKey="fillForm" />
    </>
  );
};

const renderWithPage = (page?: WfoAgentPage) =>
  render(
    <WfoAgentPageProvider>
      <PublishingPage page={page} />
      <WfoAgentChat />
    </WfoAgentPageProvider>,
  );

describe('WfoAgentChat', () => {
  beforeEach(() => {
    chatProps = undefined;
    delete config.orchestratorAgentPageContext;
    isDarkModeActive = false;
  });

  it('renders nothing when the deployment names no agent', () => {
    delete config.orchestratorAgentUrl;
    const { container } = render(<WfoAgentChat />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the popup for the configured agent with the person's token", () => {
    config.orchestratorAgentUrl = '/agui/';
    render(<WfoAgentChat />);
    const popup = screen.getByTestId('wfo-chat');
    expect(popup).toHaveAttribute('data-agent-url', '/agui/');
    expect(popup).toHaveAttribute('data-token', 'token-1');
  });

  it("hands the popup the theme's colours and the current mode", () => {
    config.orchestratorAgentUrl = '/agui/';
    isDarkModeActive = true;
    render(<WfoAgentChat />);
    const popup = screen.getByTestId('wfo-chat');
    expect(popup).toHaveAttribute('data-theme', 'dark');
    expect(popup).toHaveAttribute('data-accent', '#0077c8');
    expect(popup).toHaveAttribute('data-mark', '#04385f');
  });

  it('hands the popup the page the page published, as its wfo_page context', () => {
    config.orchestratorAgentUrl = '/agui/';
    renderWithPage(subscriptionPage);
    expect(chatProps?.context).toEqual(toWfoPageContext(subscriptionPage));
    expect(JSON.parse(chatProps?.context?.[0].value ?? '')).toEqual({ v: 1, ...subscriptionPage });
    expect(chatProps?.actions).toEqual([{ id: 'askAboutPage', label: 'askAboutPageChip', text: 'askAboutPage' }]);
  });

  it('takes the context away when the page goes', () => {
    config.orchestratorAgentUrl = '/agui/';
    const { rerender } = renderWithPage(subscriptionPage);
    rerender(
      <WfoAgentPageProvider>
        <WfoAgentChat />
      </WfoAgentPageProvider>,
    );
    expect(chatProps?.context).toEqual([]);
    expect(chatProps?.actions).toBeUndefined();
  });

  it('sends no context, chips or buttons for a page that publishes nothing or an invalid page', () => {
    config.orchestratorAgentUrl = '/agui/';
    renderWithPage(undefined);
    expect(chatProps?.context).toEqual([]);
    expect(chatProps?.actions).toBeUndefined();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    renderWithPage({ page: 'subscription', focus: { kind: 'SUBSCRIPTION', id: 'not-a-uuid' } });
    expect(chatProps?.context).toEqual([]);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('opens a new chat with the fixed question when the button is clicked', () => {
    config.orchestratorAgentUrl = '/agui/';
    renderWithPage(subscriptionPage);
    expect(chatProps?.ask).toBeUndefined();
    // Only "ask about this page": there is no form on the page
    expect(screen.getAllByRole('button')).toHaveLength(1);

    act(() => fireEvent.click(screen.getByRole('button', { name: 'askAboutPageButton' })));
    const firstAsk = chatProps?.ask;
    expect(firstAsk).toEqual({
      id: expect.any(String),
      text: 'askAboutPage',
      newChat: true,
      context: toWfoPageContext(subscriptionPage),
    });

    act(() => fireEvent.click(screen.getByRole('button', { name: 'askAboutPageButton' })));
    expect(chatProps?.ask?.id).not.toBe(firstAsk?.id);
  });

  it('offers to fill an open start form, with a button and a chip', () => {
    config.orchestratorAgentUrl = '/agui/';
    const { rerender } = renderWithPage(startFormPage);
    expect(chatProps?.actions?.map(({ id }) => id)).toEqual(['askAboutPage', 'fillForm']);

    act(() => fireEvent.click(screen.getByRole('button', { name: 'fillFormButton' })));
    expect(chatProps?.ask).toEqual({
      id: expect.any(String),
      text: 'fillForm',
      newChat: true,
      context: toWfoPageContext(startFormPage),
    });

    const nextForm: WfoAgentPage = { page: 'new_workflow', form: { workflow: 'create_note' } };
    rerender(
      <WfoAgentPageProvider>
        <PublishingPage page={nextForm} />
        <WfoAgentChat />
      </WfoAgentPageProvider>,
    );
    expect(chatProps?.context).toEqual(toWfoPageContext(nextForm));
    expect(chatProps?.ask?.context).toEqual(toWfoPageContext(startFormPage));
  });

  it('shows no buttons without an agent', () => {
    delete config.orchestratorAgentUrl;
    renderWithPage(subscriptionPage);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('publishes and sends nothing when the deployment turns page context off', () => {
    config.orchestratorAgentUrl = '/agui/';
    config.orchestratorAgentPageContext = false;
    renderWithPage(startFormPage);
    expect(screen.getByTestId('wfo-chat')).toBeInTheDocument();
    expect(chatProps?.context).toBeUndefined();
    expect(chatProps?.actions).toBeUndefined();
    expect(chatProps?.ask).toBeUndefined();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it("leaves the page's context alone when another component publishes nothing", () => {
    config.orchestratorAgentUrl = '/agui/';
    const Other = ({ page }: { page?: WfoAgentPage }) => {
      useWfoAgentPage(page);
      return null;
    };
    const renderTree = (otherPage?: WfoAgentPage) => (
      <WfoAgentPageProvider>
        <PublishingPage page={subscriptionPage} />
        <Other page={otherPage} />
        <WfoAgentChat />
      </WfoAgentPageProvider>
    );

    const { rerender } = render(renderTree(undefined));
    expect(chatProps?.context).toEqual(toWfoPageContext(subscriptionPage));

    // What a component published itself it takes back with undefined
    rerender(renderTree(startFormPage));
    expect(chatProps?.context).toEqual(toWfoPageContext(startFormPage));
    rerender(renderTree(undefined));
    expect(chatProps?.context).toEqual([]);
  });
});
