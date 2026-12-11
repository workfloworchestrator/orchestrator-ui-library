import React, { FC, useEffect, useId, useState } from 'react';

import { WfoCubeFill } from '@/icons';

import { WfoButton } from '../../ui/WfoButton';
import { WfoCollapsiblePanel, WfoCollapsibleRoot, WfoCollapsibleTrigger } from '../../ui/WfoCollapsible';
import { WfoHeading } from '../../ui/WfoHeading';
import { WfoIconTile } from '../../ui/WfoIconTile';
import { WfoLink } from '../../ui/WfoLink';
import { WfoList, WfoListItem } from '../../ui/WfoList';
import { WfoPanel } from '../../ui/WfoPanel';
import { WfoSpinner } from '../../ui/WfoSpinner';
import styles from './ThemeBuilder.module.css';
import { BASE_TOKENS, type BaseToken, type BaseTokenValues, toBaseTokenCss } from './baseTokens';
import { type ContrastCheck, readContrastChecks } from './readContrastChecks';

const MINIMUM_CONTRAST_RATIO = 4.5;
const NOTHING_TO_COPY_TEXT = 'Nothing to copy: change a value first.';
const COPIED_TEXT = 'Copied';
const COPY_FAILED_TEXT = 'Copy failed: select the text and copy it';

// The defaults live in tokens.css, so they are read from the page once, before this story sets anything.
const readDefaultValues = (): BaseTokenValues =>
  Object.fromEntries(
    BASE_TOKENS.map(({ cssName }) => [
      cssName,
      getComputedStyle(document.documentElement).getPropertyValue(cssName).trim(),
    ]),
  );

const toInputText = (baseToken: BaseToken, cssValue: string) =>
  baseToken.kind === 'number' ? String(parseFloat(cssValue)) : cssValue;

const isCssColor = (text: string) => {
  const probeElement = document.createElement('span');
  probeElement.style.color = text;
  return probeElement.style.color !== '';
};

// The CSS value for the text in a field, or undefined when the text is not valid or out of range.
const parseCssValue = (baseToken: BaseToken, inputText: string): string | undefined => {
  if (baseToken.kind === 'color') return isCssColor(inputText) ? inputText.trim() : undefined;
  const numberValue = Number(inputText);
  const isInRange = inputText.trim() !== '' && numberValue >= baseToken.min && numberValue <= baseToken.max;
  return isInRange ? `${numberValue}${baseToken.unit}` : undefined;
};

// What the page gets for the text in a field. A value that is not valid keeps the default.
const toCssValue = (baseToken: BaseToken, inputText: string, defaultValue: string) =>
  parseCssValue(baseToken, inputText) ?? defaultValue;

const toInvalidHint = (baseToken: BaseToken) =>
  baseToken.kind === 'color' ?
    'Use a CSS color, for example #0b64dd.'
  : `Use ${baseToken.min} to ${baseToken.max}. The default is used until then.`;

const toColorPickerValue = (cssValue: string) => (/^#[0-9a-f]{6}$/i.test(cssValue) ? cssValue : '#000000');

const applyValuesToPage = (values: BaseTokenValues, defaults: BaseTokenValues) =>
  BASE_TOKENS.forEach(({ cssName }) => {
    if (values[cssName] === defaults[cssName]) document.documentElement.style.removeProperty(cssName);
    else document.documentElement.style.setProperty(cssName, values[cssName]);
  });

const toContrastWarnings = (contrastChecks: ContrastCheck[]) =>
  contrastChecks
    .filter(({ ratio }) => ratio < MINIMUM_CONTRAST_RATIO)
    .map(
      ({ modeLabel, pairLabel, ratio }) =>
        `${modeLabel}: ${pairLabel} ${ratio.toFixed(1)}:1, needs ${MINIMUM_CONTRAST_RATIO}:1`,
    );

/**
 * Story-only tool: change the 4 base tokens, see the parts change at once, copy the CSS for your own file.
 * The preview uses the color mode of the Storybook toolbar. The tokens are set on <html> and removed when the story is left.
 */
export const ThemeBuilder: FC = () => {
  const idPrefix = useId();
  const [defaults] = useState(readDefaultValues);
  const [inputTexts, setInputTexts] = useState<BaseTokenValues>(() =>
    Object.fromEntries(
      BASE_TOKENS.map((baseToken) => [baseToken.cssName, toInputText(baseToken, defaults[baseToken.cssName])]),
    ),
  );
  const [contrastWarnings, setContrastWarnings] = useState(() => toContrastWarnings(readContrastChecks()));
  const [copyStatus, setCopyStatus] = useState('');

  const values: BaseTokenValues = Object.fromEntries(
    BASE_TOKENS.map((baseToken) => [
      baseToken.cssName,
      toCssValue(baseToken, inputTexts[baseToken.cssName], defaults[baseToken.cssName]),
    ]),
  );
  const cssText = toBaseTokenCss(values, defaults);

  useEffect(
    () => () => BASE_TOKENS.forEach(({ cssName }) => document.documentElement.style.removeProperty(cssName)),
    [],
  );

  const handleInputChange = (baseToken: BaseToken, inputText: string) => {
    const nextInputTexts = { ...inputTexts, [baseToken.cssName]: inputText };
    const nextValues = {
      ...values,
      [baseToken.cssName]: toCssValue(baseToken, inputText, defaults[baseToken.cssName]),
    };
    // Set on the page first, so the contrast is read from the new colors.
    applyValuesToPage(nextValues, defaults);
    setInputTexts(nextInputTexts);
    setContrastWarnings(toContrastWarnings(readContrastChecks()));
    setCopyStatus('');
  };

  const handleCopyCss = async () => {
    try {
      await navigator.clipboard.writeText(cssText);
      setCopyStatus(COPIED_TEXT);
    } catch {
      setCopyStatus(COPY_FAILED_TEXT);
    }
  };

  const renderControl = (baseToken: BaseToken) => {
    const inputId = `${idPrefix}${baseToken.cssName}`;
    const inputText = inputTexts[baseToken.cssName];
    const isInvalid = parseCssValue(baseToken, inputText) === undefined;
    const hintId = `${inputId}-hint`;
    const validationProps = { 'aria-invalid': isInvalid, 'aria-describedby': isInvalid ? hintId : undefined };
    const invalidHint = isInvalid && (
      <span id={hintId} className={styles.invalidHint}>
        {toInvalidHint(baseToken)}
      </span>
    );

    const colorFields = (
      <div className={styles.colorFields}>
        <input
          type="color"
          aria-label={`${baseToken.label} (picker)`}
          className={styles.colorPicker}
          value={toColorPickerValue(inputText)}
          onChange={(event) => handleInputChange(baseToken, event.target.value)}
        />
        <input
          id={inputId}
          type="text"
          className={styles.input}
          value={inputText}
          spellCheck={false}
          {...validationProps}
          onChange={(event) => handleInputChange(baseToken, event.target.value)}
        />
      </div>
    );
    const numberField = baseToken.kind === 'number' && (
      <input
        id={inputId}
        type="number"
        className={styles.input}
        min={baseToken.min}
        max={baseToken.max}
        step={baseToken.step}
        value={inputText}
        {...validationProps}
        onChange={(event) => handleInputChange(baseToken, event.target.value)}
      />
    );

    return (
      <div key={baseToken.cssName} className={styles.control}>
        <label htmlFor={inputId}>
          {baseToken.kind === 'number' ? `${baseToken.label} (${baseToken.unit})` : baseToken.label}
        </label>
        {baseToken.kind === 'color' ? colorFields : numberField}
        {invalidHint}
        <code className={styles.tokenName}>{baseToken.cssName}</code>
      </div>
    );
  };

  return (
    <div className={styles.root}>
      <section aria-labelledby={`${idPrefix}controls`} className={styles.controls}>
        <WfoHeading id={`${idPrefix}controls`} level={2} appearanceLevel={4}>
          Base tokens
        </WfoHeading>
        {BASE_TOKENS.map(renderControl)}
        <div role="status" aria-live="polite" aria-label="Contrast warnings" className={styles.warnings}>
          {contrastWarnings.length > 0 && (
            <ul>
              {contrastWarnings.map((warning) => (
                <li key={warning}>
                  <strong>Warning:</strong> {warning}
                </li>
              ))}
            </ul>
          )}
        </div>
        <label htmlFor={`${idPrefix}css`}>CSS for your own file</label>
        <textarea
          id={`${idPrefix}css`}
          readOnly
          rows={6}
          className={styles.cssBox}
          value={cssText || NOTHING_TO_COPY_TEXT}
        />
        <div className={styles.copyRow}>
          <WfoButton type="button" disabled={!cssText} onClick={handleCopyCss}>
            Copy CSS
          </WfoButton>
          <span role="status" aria-live="polite" aria-label="Copy status">
            {copyStatus}
          </span>
        </div>
      </section>

      <section aria-labelledby={`${idPrefix}preview`} className={styles.preview}>
        <WfoHeading id={`${idPrefix}preview`} level={2} appearanceLevel={4}>
          Preview
        </WfoHeading>
        <WfoPanel>
          <WfoHeading level={3} appearanceLevel={2}>
            Heading
          </WfoHeading>
          <p>
            Body text with a <WfoLink href="#preview">link</WfoLink>. Links keep their own color.
          </p>
          <div className={styles.buttonRow}>
            <WfoButton variant="primary">Primary</WfoButton>
            <WfoButton variant="secondary">Secondary</WfoButton>
            <WfoButton variant="ghost">Ghost</WfoButton>
            <WfoButton variant="primary" color="danger">
              Danger
            </WfoButton>
          </div>
        </WfoPanel>
        <WfoPanel>
          <WfoList title="List" emptyText="No items">
            <WfoListItem description="A description">
              <WfoLink href="#preview">First item</WfoLink>
            </WfoListItem>
            <WfoListItem>Second item</WfoListItem>
          </WfoList>
        </WfoPanel>
        <WfoPanel>
          <WfoCollapsibleRoot defaultOpen>
            <WfoCollapsibleTrigger label="Show details" />
            <WfoCollapsiblePanel>The details, shown when open.</WfoCollapsiblePanel>
          </WfoCollapsibleRoot>
        </WfoPanel>
        <div className={styles.buttonRow}>
          <WfoIconTile color="info">
            <WfoCubeFill width={32} height={32} color="currentColor" />
          </WfoIconTile>
          <WfoSpinner label="Loading preview" />
        </div>
      </section>
    </div>
  );
};
