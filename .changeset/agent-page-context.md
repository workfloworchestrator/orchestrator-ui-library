---
'@orchestrator-ui/orchestrator-ui-components': minor
---

The WFO agent's chat knows which page the person is looking at, and pages can ask it about themselves.

- Every message to the agent carries one `wfo_page` context entry with typed values only: the page kind, the resolved tab, the IDs (UUIDs) of the entities on screen in display order, the paging, whether a search filter is applied, and on a start form the workflow's name and the subscription. Never a URL, query string, filter text, sort, label or description. Every value comes from data the page loaded and shows, not from the URL; anything invalid (a non-UUID ID, an unknown enum value or key) sends no context at all. A list with more rows sends the first 100 IDs per kind and 200 in total.
- The lists publish their rows: workflows, tasks, subscriptions, and the metadata products, product blocks, resource types, workflows, tasks and schedules. The subscription and process detail pages publish the entity once it has loaded; the start page and settings their page kind; the start forms (both layouts) their workflow and subscription.
- An "Ask the agent" button next to the search field of those lists, in the steps bar of a workflow or task, and in the header of a subscription opens a new chat with a fixed question about the page. A "Fill with agent" button on the start forms asks the agent to fill the form in the chat. The chat offers the same questions as chips. All texts are translations (new `agent` namespace).
- New config option `orchestratorAgentPageContext` (default on). Set it to `false` for an app that routes its pages differently: nothing is published or sent, and the buttons and chips are hidden. The buttons only show with `orchestratorAgentUrl` set.
- New public API for custom pages: `useWfoAgentPage`, `WfoAgentPageProvider` (`WfoPageTemplate` includes it), `WfoAskAgentButton`, `toWfoPageContext`, `buildWfoAgentListPage` and the `WfoAgentPage` types. `WfoAdvancedTable` and `WfoStructuredSearchTable` get an opt-in `showAskAgent` prop, and `WfoProcessesList` an `agentPage` prop.
- Needs `@orchestrator-ui/orchestrator-agent-chat` 0.2.3 for the buttons and chips (`ask` and `actions`); 0.2.2 sends the page context but ignores those. The dependency is bumped to `^0.2.3`; the lockfile still resolves 0.2.2 until 0.2.3 is published and `pnpm install` updates it.
