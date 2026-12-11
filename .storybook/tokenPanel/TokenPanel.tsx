// Dev only: the "Design tokens" addon panel. Tweak tokens live and save them to src/tokens/source.
// Runs in the Storybook manager (the outer UI). It sends the draft values to the story preview over the channel.
import React, { FC, useEffect, useRef, useState } from 'react';

import { DOCS_RENDERED, STORY_RENDERED } from 'storybook/internal/core-events';
import { useChannel, useGlobals } from 'storybook/manager-api';

import {
  Button,
  ColorPicker,
  DesignToken,
  Header,
  Panel,
  Row,
  RowText,
  StatusMessage,
  TextInput,
  Title,
  Toggle,
  TokenName,
  TokenSourceFiles,
  flattenTokens,
  getDraftKey,
  toCssValue,
  toSwatchHexColor,
} from './panelShared.tsx';
import {
  SAVE_HEADERS,
  TOKEN_PANEL_API,
  TOKEN_PREVIEW_EVENT,
  type TokenChange,
  type TokenFile,
  type TokenPreviewValues,
  USED_TOKENS_EVENT,
  USED_TOKENS_REQUEST_EVENT,
} from './tokenPanelApi.ts';

export const TokenPanel: FC = () => {
  const [globals] = useGlobals();
  const colorMode: 'light' | 'dark' = globals.colorMode === 'dark' ? 'dark' : 'light';
  const [sourceFiles, setSourceFiles] = useState<TokenSourceFiles>();
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [searchText, setSearchText] = useState('');
  const [showOnlyUsedTokens, setShowOnlyUsedTokens] = useState(true);
  // The --wfo-* variables the open story uses. Undefined on a Docs page or before the story answers.
  const [usedTokens, setUsedTokens] = useState<string[]>();
  const [statusMessage, setStatusMessage] = useState('');

  const loadSourceFiles = (response: Promise<Response>) =>
    response
      .then(async (apiResponse) => {
        if (!apiResponse.ok) throw new Error(await apiResponse.text());
        setSourceFiles(await apiResponse.json());
        return true;
      })
      .catch((error: Error) => {
        setStatusMessage(`Not available: ${error.message}. Run pnpm storybook.`);
        return false;
      });

  // Load again when you come back from the editor: a source file may have changed by hand.
  useEffect(() => {
    const reloadSourceFiles = () => loadSourceFiles(fetch(TOKEN_PANEL_API));
    reloadSourceFiles();
    window.addEventListener('focus', reloadSourceFiles);
    return () => window.removeEventListener('focus', reloadSourceFiles);
  }, []);

  const visibleFiles: TokenFile[] = ['base.json', `color.${colorMode}.json`];
  const tokens = sourceFiles ? visibleFiles.flatMap((file) => flattenTokens(file, sourceFiles[file])) : [];
  const isUsedFilterOn = showOnlyUsedTokens && usedTokens !== undefined;
  const filteredTokens = tokens.filter(
    (token) =>
      token.cssVariable.includes(searchText.trim().toLowerCase())
      && (!isUsedFilterOn || usedTokens.includes(token.cssVariable)),
  );
  const draftCount = Object.keys(draftValues).length;
  // Every visible token (with its unsaved draft), to compute the swatch of a formula token.
  const cssValuesByVariable = Object.fromEntries(
    tokens.map((token) => [token.cssVariable, toCssValue(draftValues[getDraftKey(token)] ?? token.value)]),
  );

  const previewValues: TokenPreviewValues = Object.fromEntries(
    tokens.flatMap((token) => {
      const draftValue = draftValues[getDraftKey(token)];
      return draftValue === undefined ? [] : [[token.cssVariable, toCssValue(draftValue)]];
    }),
  );
  const previewValuesRef = useRef(previewValues);
  previewValuesRef.current = previewValues;
  // Send again after each render of a story or Docs page: a new page starts without the draft.
  const emit = useChannel({
    [STORY_RENDERED]: () => {
      emit(TOKEN_PREVIEW_EVENT, previewValuesRef.current);
      emit(USED_TOKENS_REQUEST_EVENT);
    },
    [DOCS_RENDERED]: () => {
      emit(TOKEN_PREVIEW_EVENT, previewValuesRef.current);
      setUsedTokens(undefined);
    },
    [USED_TOKENS_EVENT]: (cssVariables: string[]) => setUsedTokens(cssVariables),
  });
  useEffect(() => emit(USED_TOKENS_REQUEST_EVENT), []); // eslint-disable-line react-hooks/exhaustive-deps
  const previewKey = JSON.stringify(previewValues);
  useEffect(() => emit(TOKEN_PREVIEW_EVENT, previewValues), [previewKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateDraftValue = (token: DesignToken, draftValue: string) =>
    setDraftValues((previousDraftValues) => {
      const nextDraftValues = { ...previousDraftValues, [getDraftKey(token)]: draftValue };
      if (draftValue === token.value) delete nextDraftValues[getDraftKey(token)];
      return nextDraftValues;
    });

  const handleReset = () => {
    setDraftValues({});
    setStatusMessage('');
  };

  const handleSave = async () => {
    const changes: TokenChange[] = Object.entries(draftValues).map(([draftKey, value]) => {
      const [file, path] = draftKey.split(':') as [TokenFile, string];
      return { file, path: path.split('.'), value };
    });
    setStatusMessage('Saving and running build:tokens…');
    const isSaved = await loadSourceFiles(
      fetch(TOKEN_PANEL_API, { method: 'POST', headers: SAVE_HEADERS, body: JSON.stringify({ changes }) }),
    );
    if (!isSaved) return;
    setDraftValues({});
    setStatusMessage(`Saved ${changes.length} token(s) to src/tokens/source.`);
  };

  return (
    <Panel>
      <Header>
        <Title>Design tokens ({colorMode})</Title>
        <Button type="button" disabled={!draftCount} onClick={handleReset}>
          Reset
        </Button>
        <Button type="button" isPrimary disabled={!draftCount} onClick={handleSave}>
          Save {draftCount || ''}
        </Button>
      </Header>
      <TextInput
        placeholder="Filter, for example status-info"
        aria-label="Filter tokens"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <Toggle>
        <input
          type="checkbox"
          checked={showOnlyUsedTokens}
          onChange={(event) => setShowOnlyUsedTokens(event.target.checked)}
        />
        Only tokens this story uses{usedTokens ? ` (${usedTokens.length})` : ''}
      </Toggle>
      {statusMessage && <StatusMessage>{statusMessage}</StatusMessage>}
      {filteredTokens.map((token) => {
        const draftValue = draftValues[getDraftKey(token)] ?? token.value;
        return (
          <Row key={getDraftKey(token)}>
            {token.type === 'color' ?
              <ColorPicker
                type="color"
                aria-label={`${token.cssVariable} color picker`}
                value={toSwatchHexColor(draftValue, cssValuesByVariable)}
                onChange={(event) => updateDraftValue(token, event.target.value.toUpperCase())}
              />
            : <span />}
            <RowText>
              <TokenName isChanged={draftValue !== token.value}>{token.cssVariable}</TokenName>
              <TextInput
                aria-label={token.cssVariable}
                value={draftValue}
                onChange={(event) => updateDraftValue(token, event.target.value)}
              />
            </RowText>
          </Row>
        );
      })}
    </Panel>
  );
};
