// Dev only: the "Component styles" addon panel. Shows the source CSS rules that apply to the open story,
// lets you change their values live, and saves them to the .module.css file.
// Runs in the Storybook manager (the outer UI). It sends the draft values to the story preview over the channel.
import React, { FC, useEffect, useRef, useState } from 'react';

import { DOCS_RENDERED, STORY_RENDERED } from 'storybook/internal/core-events';
import { useChannel, useGlobals } from 'storybook/manager-api';
import { styled } from 'storybook/theming';

import {
  Button,
  type DesignToken,
  Header,
  Panel,
  StatusMessage,
  TextInput,
  Title,
  type TokenSourceFiles,
  flattenTokens,
} from './panelShared.tsx';
import {
  type CssDeclarationChange,
  type CssRuleReference,
  type CssSourceRule,
  SAVE_HEADERS,
  STYLES_PANEL_API,
  STYLE_PREVIEW_EVENT,
  TOKEN_PANEL_API,
  type TokenFile,
  USED_STYLES_EVENT,
  USED_TOKENS_REQUEST_EVENT,
  type UsedCssRule,
} from './tokenPanelApi.ts';

type CssRulesByFile = Record<string, CssSourceRule[]>;

const TOKEN_OPTIONS_ID = 'wfo-component-styles-token-options';

const getRuleKey = ({ file, selector, occurrence }: CssRuleReference) => `${file}|${selector}|${occurrence}`;
const getChangeKey = (rule: CssRuleReference, property: string) => `${getRuleKey(rule)}|${property}`;

const FileName = styled.h3(({ theme }) => ({
  margin: '16px 0 4px',
  fontSize: theme.typography.size.s1,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: theme.textMutedColor,
}));
const RuleBox = styled.div(({ theme }) => ({
  marginTop: 8,
  padding: 8,
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.input.borderRadius,
}));
const Selector = styled.code(({ theme }) => ({
  display: 'block',
  marginBottom: 6,
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
  fontWeight: theme.typography.weight.bold,
  wordBreak: 'break-all',
}));
const AtRule = styled.span(({ theme }) => ({ display: 'block', color: theme.textMutedColor, fontWeight: 'normal' }));
const DeclarationRow = styled.label({
  display: 'grid',
  gridTemplateColumns: 'minmax(90px, 35%) 1fr',
  gap: 6,
  alignItems: 'center',
  marginTop: 4,
});
const PropertyName = styled.span<{ isChanged: boolean }>(({ theme, isChanged }) => ({
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
  color: isChanged ? theme.color.warning : theme.textMutedColor,
  fontWeight: isChanged ? theme.typography.weight.bold : undefined,
  wordBreak: 'break-all',
}));
const TokenHint = styled.span(({ theme }) => ({
  gridColumn: 2,
  display: 'flex',
  gap: 4,
  alignItems: 'center',
  fontSize: theme.typography.size.s1,
  color: theme.textMutedColor,
}));
const Swatch = styled.span<{ color: string }>(({ theme, color }) => ({
  width: 10,
  height: 10,
  borderRadius: 2,
  border: `1px solid ${theme.appBorderColor}`,
  background: color,
}));

export const StylesPanel: FC = () => {
  const [globals] = useGlobals();
  const colorMode: 'light' | 'dark' = globals.colorMode === 'dark' ? 'dark' : 'light';
  // The source rules that apply to the open story. Undefined on a Docs page or before the story answers.
  const [usedRules, setUsedRules] = useState<UsedCssRule[]>();
  const [cssRulesByFile, setCssRulesByFile] = useState<CssRulesByFile>({});
  const [tokenSourceFiles, setTokenSourceFiles] = useState<TokenSourceFiles>();
  const [draftChanges, setDraftChanges] = useState<Record<string, CssDeclarationChange>>({});
  const [searchText, setSearchText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const usedFiles = [...new Set((usedRules ?? []).map((usedRule) => usedRule.file))];
  const usedFilesKey = usedFiles.join(',');

  const loadCssRules = (response: Promise<Response>) =>
    response
      .then(async (apiResponse) => {
        if (!apiResponse.ok) throw new Error(await apiResponse.text());
        const loadedRules: CssRulesByFile = await apiResponse.json();
        setCssRulesByFile((previousRules) => ({ ...previousRules, ...loadedRules }));
        return true;
      })
      .catch((error: Error) => {
        setStatusMessage(`Not available: ${error.message}`);
        return false;
      });

  // Load again when you come back from the editor: a CSS or token file may have changed by hand.
  useEffect(() => {
    const reloadSourceFiles = () => {
      if (usedFilesKey) loadCssRules(fetch(`${STYLES_PANEL_API}?files=${encodeURIComponent(usedFilesKey)}`));
      fetch(TOKEN_PANEL_API)
        .then((response) => (response.ok ? response.json() : undefined))
        .then(setTokenSourceFiles)
        .catch(() => undefined);
    };
    reloadSourceFiles();
    window.addEventListener('focus', reloadSourceFiles);
    return () => window.removeEventListener('focus', reloadSourceFiles);
  }, [usedFilesKey]);

  const draftChangesRef = useRef(draftChanges);
  draftChangesRef.current = draftChanges;
  const emit = useChannel({
    [STORY_RENDERED]: () => {
      emit(STYLE_PREVIEW_EVENT, Object.values(draftChangesRef.current));
      emit(USED_TOKENS_REQUEST_EVENT);
    },
    [DOCS_RENDERED]: () => setUsedRules(undefined),
    [USED_STYLES_EVENT]: (rules: UsedCssRule[]) => setUsedRules(rules),
  });
  useEffect(() => emit(USED_TOKENS_REQUEST_EVENT), []); // eslint-disable-line react-hooks/exhaustive-deps
  const draftKey = JSON.stringify(draftChanges);
  useEffect(() => emit(STYLE_PREVIEW_EVENT, Object.values(draftChanges)), [draftKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const tokens: DesignToken[] =
    tokenSourceFiles ?
      (['base.json', `color.${colorMode}.json`] as TokenFile[]).flatMap((file) =>
        flattenTokens(file, tokenSourceFiles[file]),
      )
    : [];
  const tokensByCssVariable = new Map(tokens.map((token) => [token.cssVariable, token]));

  const updateDraftValue = (rule: CssRuleReference, property: string, sourceValue: string, draftValue: string) =>
    setDraftChanges((previousChanges) => {
      const nextChanges = {
        ...previousChanges,
        [getChangeKey(rule, property)]: { ...rule, property, value: draftValue },
      };
      if (draftValue === sourceValue) delete nextChanges[getChangeKey(rule, property)];
      return nextChanges;
    });

  const handleReset = () => {
    setDraftChanges({});
    setStatusMessage('');
  };

  const handleSave = async () => {
    const changes = Object.values(draftChanges);
    const isSaved = await loadCssRules(
      fetch(STYLES_PANEL_API, { method: 'POST', headers: SAVE_HEADERS, body: JSON.stringify({ changes }) }),
    );
    if (!isSaved) return;
    setDraftChanges({});
    setStatusMessage(`Saved ${changes.length} value(s) to the CSS file.`);
  };

  const draftCount = Object.keys(draftChanges).length;
  const normalizedSearchText = searchText.trim().toLowerCase();

  const renderTokenHint = (value: string) => {
    const usedTokens = [...value.matchAll(/var\((--wfo-[\w-]+)/g)].flatMap(
      ([, cssVariable]) => tokensByCssVariable.get(cssVariable) ?? [],
    );
    return usedTokens.length ?
        <TokenHint>
          {usedTokens.map((token) => (
            <React.Fragment key={token.cssVariable}>
              {token.type === 'color' && <Swatch color={token.value} />}
              {token.value}
            </React.Fragment>
          ))}
        </TokenHint>
      : null;
  };

  const renderRule = (usedRule: UsedCssRule) => {
    const sourceRule = cssRulesByFile[usedRule.file]?.find(
      (cssRule) => cssRule.selector === usedRule.selector && cssRule.occurrence === usedRule.occurrence,
    );
    if (!sourceRule) return null;
    const declarations = sourceRule.declarations.filter(
      ({ property, value }) =>
        !normalizedSearchText
        || usedRule.selector.toLowerCase().includes(normalizedSearchText)
        || property.includes(normalizedSearchText)
        || value.toLowerCase().includes(normalizedSearchText),
    );
    if (!declarations.length) return null;
    return (
      <RuleBox key={getRuleKey(usedRule)}>
        <Selector>
          {sourceRule.atRule && <AtRule>{sourceRule.atRule}</AtRule>}
          {usedRule.selector}
        </Selector>
        {declarations.map(({ property, value: sourceValue }) => {
          const draftValue = draftChanges[getChangeKey(usedRule, property)]?.value ?? sourceValue;
          return (
            <DeclarationRow key={property}>
              <PropertyName isChanged={draftValue !== sourceValue}>{property}</PropertyName>
              <TextInput
                aria-label={`${usedRule.selector} ${property}`}
                list={TOKEN_OPTIONS_ID}
                value={draftValue}
                onChange={(event) => updateDraftValue(usedRule, property, sourceValue, event.target.value)}
              />
              {renderTokenHint(draftValue)}
            </DeclarationRow>
          );
        })}
      </RuleBox>
    );
  };

  return (
    <Panel>
      <Header>
        <Title>Component styles</Title>
        <Button type="button" disabled={!draftCount} onClick={handleReset}>
          Reset
        </Button>
        <Button type="button" isPrimary disabled={!draftCount} onClick={handleSave}>
          Save {draftCount || ''}
        </Button>
      </Header>
      <TextInput
        placeholder="Filter, for example padding or primary"
        aria-label="Filter styles"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <datalist id={TOKEN_OPTIONS_ID}>
        {tokens.map((token) => (
          <option key={token.cssVariable} value={`var(${token.cssVariable})`}>
            {token.value}
          </option>
        ))}
      </datalist>
      {statusMessage && <StatusMessage>{statusMessage}</StatusMessage>}
      {usedRules === undefined && <StatusMessage>Open a story to see its styles.</StatusMessage>}
      {usedFiles.map((file) => (
        <section key={file}>
          <FileName>{file.split('/').pop()}</FileName>
          {(usedRules ?? []).filter((usedRule) => usedRule.file === file).map(renderRule)}
        </section>
      ))}
    </Panel>
  );
};
