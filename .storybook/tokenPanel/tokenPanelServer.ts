// Dev only: lets the Storybook token panel read src/tokens/source/*.json and save changes back to it.
// It also runs `pnpm run build:tokens` on save and when you edit a source file by hand,
// so tokens.css updates and Storybook shows the new values.
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import type { IncomingMessage } from 'node:http';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Plugin } from 'vite';

import { parseCssRules, setCssDeclaration } from './cssSource.ts';
import { setJsonStringValue } from './setJsonStringValue.ts';
import {
  type CssDeclarationChange,
  SAVE_HEADER,
  STYLES_PANEL_API,
  TOKEN_FILES,
  TOKEN_PANEL_API,
  type TokenChange,
  type TokenFile,
  isEditableCssFile,
} from './tokenPanelApi.ts';

const LIBRARY_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const sourcePath = (file: TokenFile) => `${LIBRARY_ROOT}src/tokens/source/${file}`;

const readBody = (request: IncomingMessage) =>
  new Promise<string>((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => (body += chunk));
    request.on('end', () => resolve(body));
    request.on('error', reject);
  });

// Blocks saves from other websites: see SAVE_HEADER.
const assertSaveHeader = (request: IncomingMessage) => {
  if (request.headers[SAVE_HEADER] !== '1') throw new Error(`Missing ${SAVE_HEADER} header`);
};

const saveChanges = async (changes: TokenChange[]) => {
  for (const file of TOKEN_FILES) {
    const fileChanges = changes.filter((change) => change.file === file);
    if (!fileChanges.length) continue;
    // Edit only the changed values, so the rest of the file keeps its formatting.
    const text = fileChanges.reduce(
      (current, change) => setJsonStringValue(current, [...change.path, '$value'], change.value),
      readFileSync(sourcePath(file), 'utf8'),
    );
    writeFileSync(sourcePath(file), text);
  }
  await buildTokens();
};

// One build at a time: a save and the file watcher can ask for a build at the same moment.
let buildQueue = Promise.resolve();
const buildTokens = () => {
  buildQueue = buildQueue
    .catch(() => undefined)
    .then(async () => {
      await promisify(execFile)('pnpm', ['run', 'build:tokens'], { cwd: LIBRARY_ROOT });
    });
  return buildQueue;
};

const readCssRules = (files: string[]) =>
  Object.fromEntries(
    files
      .filter(isEditableCssFile)
      .map((file) => [
        file,
        parseCssRules(readFileSync(`${LIBRARY_ROOT}${file}`, 'utf8')).map(
          ({ selector, occurrence, atRule, declarations }) => ({ selector, occurrence, atRule, declarations }),
        ),
      ]),
  );

// Vite sees the change and updates the CSS module in the story.
const saveCssChanges = (changes: CssDeclarationChange[]) => {
  for (const file of new Set(changes.map((change) => change.file))) {
    if (!isEditableCssFile(file)) throw new Error(`Not an editable CSS file: ${file}`);
    const cssText = changes
      .filter((change) => change.file === file)
      .reduce(
        (currentText, change) => setCssDeclaration(currentText, change),
        readFileSync(`${LIBRARY_ROOT}${file}`, 'utf8'),
      );
    writeFileSync(`${LIBRARY_ROOT}${file}`, cssText);
  }
};

export const tokenPanelServer = (): Plugin => ({
  name: 'wfo-token-panel',
  apply: 'serve',
  configureServer(server) {
    // A hand edit of a source file rebuilds tokens.css too.
    const sourceFiles = TOKEN_FILES.map(sourcePath);
    server.watcher.add(sourceFiles);
    server.watcher.on('change', (changedFile) => {
      if (!sourceFiles.includes(changedFile)) return;
      buildTokens().catch((error: Error) => server.config.logger.error(`build:tokens failed: ${error.message}`));
    });
    // GET ?files=a.css,b.css -> the rules of those files. POST { changes } -> saves them, then returns the rules.
    server.middlewares.use(STYLES_PANEL_API, async (request, response) => {
      try {
        let files = new URL(request.url ?? '', 'http://localhost').searchParams.get('files')?.split(',') ?? [];
        if (request.method === 'POST') {
          assertSaveHeader(request);
          const { changes } = JSON.parse(await readBody(request)) as { changes: CssDeclarationChange[] };
          saveCssChanges(changes);
          files = [...new Set(changes.map((change) => change.file))];
        }
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(readCssRules(files)));
      } catch (error) {
        response.statusCode = 500;
        response.end(error instanceof Error ? error.message : String(error));
      }
    });
    server.middlewares.use(TOKEN_PANEL_API, async (request, response) => {
      try {
        if (request.method === 'POST') {
          assertSaveHeader(request);
          const { changes } = JSON.parse(await readBody(request)) as { changes: TokenChange[] };
          if (changes.some((change) => !TOKEN_FILES.includes(change.file))) throw new Error('Unknown token file');
          await saveChanges(changes);
        }
        const files = Object.fromEntries(
          TOKEN_FILES.map((file) => [file, JSON.parse(readFileSync(sourcePath(file), 'utf8'))]),
        );
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(files));
      } catch (error) {
        response.statusCode = 500;
        response.end(error instanceof Error ? error.message : String(error));
      }
    });
  },
});
