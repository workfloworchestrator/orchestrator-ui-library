import React, {
  FC,
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { useTranslations } from 'next-intl';

import type { AgentContext } from '@orchestrator-ui/orchestrator-agent-chat';

import { useGetOrchestratorConfig } from '@/hooks';

import { WfoAgentPage, toWfoPageContext } from './pageContext';

/** A question the page asks the agent: the chat opens and sends `text` once per `id`. */
export type WfoAgentAsk = {
  id: string;
  text: string;
  newChat?: boolean;
  context?: AgentContext[];
};

/** The questions a page can ask: each a translation in the `agent` namespace, never text built from page data. */
export type WfoAgentAskKey = 'askAboutPage' | 'fillForm';

type WfoAgentPagePublisher = {
  publish: (owner: string, page: WfoAgentPage | undefined) => void;
  unpublish: (owner: string) => void;
};

export type WfoAgentPageState = {
  /** The deployment sends page context (`orchestratorAgentPageContext`, on unless set to false). */
  isEnabled: boolean;
  /** The page as published, when it is enabled. */
  page?: WfoAgentPage;
  /** The page as the chat sends it: empty when there is none, it is disabled or the page is invalid. */
  context: AgentContext[];
  /** The last question asked from the page, for the chat. */
  ask?: WfoAgentAsk;
  /** Opens the chat on a new chat and asks the question behind `textKey`. */
  askAgent: (textKey: WfoAgentAskKey) => void;
};

const noPublisher: WfoAgentPagePublisher = { publish: () => {}, unpublish: () => {} };
const noPageState: WfoAgentPageState = { isEnabled: false, context: [], askAgent: () => {} };

const WfoAgentPagePublisherContext = createContext<WfoAgentPagePublisher>(noPublisher);
const WfoAgentPageStateContext = createContext<WfoAgentPageState>(noPageState);

// A fresh id per question: the chat remembers the last id it asked, also across page loads.
const newAskId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export type WfoAgentPageProviderProps = {
  children: ReactNode;
};

/**
 * Holds the page the person is looking at, as the page itself publishes it with `useWfoAgentPage`, and the question
 * a button on the page asks. The agent's chat reads both. Wrap the page and the chat in it (`WfoPageTemplate` does).
 */
export const WfoAgentPageProvider: FC<WfoAgentPageProviderProps> = ({ children }) => {
  const { orchestratorAgentPageContext } = useGetOrchestratorConfig();
  const isEnabled = orchestratorAgentPageContext !== false;
  const t = useTranslations('agent');
  const [published, setPublished] = useState<{ owner: string; page: WfoAgentPage | undefined }>();
  const [ask, setAsk] = useState<WfoAgentAsk>();

  const publisher = useMemo<WfoAgentPagePublisher>(
    () => ({
      publish: (owner, page) => setPublished({ owner, page }),
      // Only the page that published it takes it away: the next page may have published already
      unpublish: (owner) => setPublished((current) => (current?.owner === owner ? undefined : current)),
    }),
    [],
  );

  const page = isEnabled ? published?.page : undefined;
  const context = useMemo(() => toWfoPageContext(page), [page]);
  const askAgent = useCallback(
    (textKey: WfoAgentAskKey) => setAsk({ id: newAskId(), text: t(textKey), newChat: true, context }),
    [context, t],
  );

  const state = useMemo<WfoAgentPageState>(
    () => ({ isEnabled, page, context, ask: isEnabled ? ask : undefined, askAgent }),
    [isEnabled, page, context, ask, askAgent],
  );

  return (
    <WfoAgentPagePublisherContext.Provider value={publisher}>
      <WfoAgentPageStateContext.Provider value={state}>{children}</WfoAgentPageStateContext.Provider>
    </WfoAgentPagePublisherContext.Provider>
  );
};

/** The published page and the question asked, for the chat and the "ask the agent" buttons. */
export const useWfoAgentPageState = (): WfoAgentPageState => useContext(WfoAgentPageStateContext);

/**
 * Tells the agent which page the person is looking at, while the calling component is mounted. Pass only values
 * the page loaded and shows (see `WfoAgentPage`), never anything read from the URL. `undefined` publishes nothing,
 * and takes back what this component published before. Outside a `WfoAgentPageProvider`, or with
 * `orchestratorAgentPageContext: false`, nothing is published.
 */
export const useWfoAgentPage = (page: WfoAgentPage | undefined): void => {
  const { publish, unpublish } = useContext(WfoAgentPagePublisherContext);
  const owner = useId();
  // Published again only when its content changes, not on every render with a new object
  const content = page ? JSON.stringify(page) : undefined;

  useEffect(() => {
    // `undefined` takes back only what this component published, never the page another component (such as the page
    // around it) published
    if (content) publish(owner, JSON.parse(content) as WfoAgentPage);
    else unpublish(owner);
  }, [publish, unpublish, owner, content]);

  useEffect(() => () => unpublish(owner), [unpublish, owner]);
};
