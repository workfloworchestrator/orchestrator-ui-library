import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FieldSelectorProps, defaultPlaceholderFieldName } from 'react-querybuilder';

import { useTranslations } from 'next-intl';

import type { EuiComboBoxOptionOption } from '@elastic/eui';
import { EuiComboBox, EuiLoadingSpinner, EuiText } from '@elastic/eui';

import { getWfoStructuredSearchTableStyles } from '@/components/WfoTable/WfoStructuredSearchTable/styles';
import { usePathAutocomplete, useWithOrchestratorTheme } from '@/hooks';
import { PathInfo, WfoQueryBuilderContext } from '@/types';

// react-querybuilder applies the `.rule` class to the rule container and `.rule-value` to
// the value-editor cell (see `standardClassnames` in @react-querybuilder/core). We hop from
// the EuiComboBox search input up to the enclosing rule and focus the value editor's first
// focusable child on the next frame, once react-querybuilder has re-rendered the rule with
// the editor type for the new field.
const focusValueEditorAfterRender = (searchInput: HTMLInputElement | null) => {
  if (!searchInput) return;
  requestAnimationFrame(() => {
    const valueCell = searchInput.closest('.rule')?.querySelector('.rule-value');
    const focusable = valueCell?.querySelector<HTMLElement>(
      'input:not([disabled]), textarea:not([disabled]), button:not([disabled])',
    );

    if (!focusable) return;
    focusable.focus();
    if (focusable instanceof HTMLInputElement && (focusable.type === 'text' || focusable.type === 'number')) {
      focusable.select();
    }
  });
};

interface WfoFieldSelectorProps extends Omit<FieldSelectorProps, 'context'> {
  context: WfoQueryBuilderContext;
}

export const WfoFieldSelector: FC<WfoFieldSelectorProps> = ({ handleOnChange, disabled, rule, context }) => {
  const { field } = rule;
  const { useAdvancedNestedSearch, onFieldSelected, entityKind } = context;
  const [autoFocus] = useState(field === defaultPlaceholderFieldName);
  const selectedField = field === defaultPlaceholderFieldName ? '' : field;
  const [searchTerm, setSearchTerm] = useState('');
  const [hasFocus, setHasFocus] = useState(false);
  const [searchInput, setSearchInput] = useState<HTMLInputElement | null>(null);
  const optionsRef = useRef<EuiComboBoxOptionOption<string>[]>([]);
  const handleFieldSelectionRef = useRef<(selected: EuiComboBoxOptionOption<string>[]) => void>(() => {});
  const t = useTranslations('search.page');
  const { fieldSelectorPathIndentStyles } = useWithOrchestratorTheme(getWfoStructuredSearchTableStyles);
  const getOption = (path: string) => ({
    value: path,
    label: path,
  });

  // Each leaf is listed followed by its full paths. Leaf names never contain a dot, so a dot marks a
  // path, which is indented to read as belonging to the leaf above it. A prepended spacer, rather than
  // a custom renderOption, keeps EUI's default rendering that truncates long paths around the match.
  const getAutocompleteOption = (path: string): EuiComboBoxOptionOption<string> =>
    path.includes('.') ?
      { ...getOption(path), prepend: <span css={fieldSelectorPathIndentStyles} data-test-subj="pathIndent" /> }
    : getOption(path);

  const isSelectablePath = (path: string) => useAdvancedNestedSearch || !path.includes('.');

  const getOptionsFromPathInfo = (pathInfos: PathInfo[]): EuiComboBoxOptionOption<string>[] =>
    pathInfos.flatMap((pathInfo) =>
      [pathInfo.path, ...(pathInfo.availablePaths ?? [])].filter(isSelectablePath).map(getAutocompleteOption),
    );

  const trimmedSearchTerm = searchTerm.trim();
  const autocompletePrefix = trimmedSearchTerm || (hasFocus ? selectedField : '');
  const { paths, loading: isLoading, error: errorMessage } = usePathAutocomplete(autocompletePrefix, entityKind);

  const normalizedSearchTerm = trimmedSearchTerm.toLowerCase();
  const matchesSearchTerm = (option: EuiComboBoxOptionOption<string>) =>
    option.label.toLowerCase().includes(normalizedSearchTerm);

  // The combobox is `async`: the backend decides which paths match, so EUI does not drop results
  // that do not contain the typed text. Only while a lookup is pending (debounce or request) does the
  // hook still return the previous lookup's paths; those are narrowed to the typed text so stale
  // results do not linger, as EUI's own filter did before.
  const autocompleteOptions = getOptionsFromPathInfo(paths);
  const listedAutocompleteOptions = isLoading ? autocompleteOptions.filter(matchesSearchTerm) : autocompleteOptions;

  const startTypingHintOption: EuiComboBoxOptionOption<string> = {
    label: t('startTypingToLoadOptions'),
    disabled: true,
  };
  const options: EuiComboBoxOptionOption<string>[] =
    autocompletePrefix ? listedAutocompleteOptions : [startTypingHintOption];

  const renderHintOption = (option: EuiComboBoxOptionOption<string>) => (
    <EuiText size="xs" color="default">
      {option.label}
    </EuiText>
  );
  const hasListedOptions =
    autocompletePrefix !== '' && options.some((option) => !option.disabled && option.value !== selectedField);
  const showLoadingState = isLoading && !hasListedOptions;
  const showFieldSpinner = isLoading && hasListedOptions;
  const fieldIconsContainer = useMemo(
    () => searchInput?.closest('.euiFormControlLayout')?.querySelector('.euiFormControlLayoutIcons') ?? null,
    [searchInput],
  );

  const storeFieldOperators = (selectedValue: string) => {
    const matchingPath =
      paths.find((path) => path.path === selectedValue)
      ?? paths.find((path) => path.availablePaths?.includes(selectedValue));
    const operators = matchingPath?.operators ?? [];

    onFieldSelected(selectedValue, operators, matchingPath);
  };

  const handleFieldSelection = (selectedOptions: EuiComboBoxOptionOption<string>[]) => {
    const selectedOption = selectedOptions[0];
    const selectedValue = selectedOption?.value || '';
    setSearchTerm('');
    storeFieldOperators(selectedValue);

    handleOnChange(selectedValue);

    if (selectedValue) focusValueEditorAfterRender(searchInput);
  };

  // EuiComboBox only auto-selects on Enter/Tab when exactly one option matches the typed
  // text. When several options share the typed prefix, the exact-match option is not picked
  // unless the user arrow-navigates. Patch that with a native keydown listener on the input.
  optionsRef.current = options;
  handleFieldSelectionRef.current = handleFieldSelection;

  useEffect(() => {
    if (!searchInput) return;

    const autoSelectExactMatchOption = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== 'Tab') return;
      // Let EuiComboBox handle selection when an option is keyboard-highlighted.
      if (searchInput.getAttribute('aria-activedescendant')) return;
      const typed = searchInput.value.trim();
      if (!typed) return;
      const exactMatch = optionsRef.current.find(
        (option) => !option.disabled && option.label.toLowerCase() === typed.toLowerCase(),
      );
      if (!exactMatch) return;
      // Prevent both Enter (form submit / EUI's no-op fallback) and Tab (native focus
      // shift to the operator selector) — handleFieldSelection moves focus to the value
      // editor itself, and a native Tab in the meantime causes a visible focus flash.
      event.preventDefault();
      handleFieldSelectionRef.current([exactMatch]);

      // EuiComboBox keeps its own internal `searchValue` and `isListOpen` state. Clearing
      // the value via the React-recognised native setter + input event suppresses EUI's
      // "typed-but-not-selected" warning icon (the `markAsInvalid` branch in combo_box.js).
      // The synthetic Escape closes the dropdown without disturbing focus.
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      nativeInputValueSetter?.call(searchInput, '');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    };

    searchInput.addEventListener('keydown', autoSelectExactMatchOption);
    return () => searchInput.removeEventListener('keydown', autoSelectExactMatchOption);
  }, [searchInput]);

  return (
    <>
      {showFieldSpinner
        && fieldIconsContainer
        && createPortal(<EuiLoadingSpinner size="m" aria-label={t('loadingOptions')} />, fieldIconsContainer)}
      <EuiComboBox
        placeholder={t('searchFieldsPlaceholder')}
        async
        options={options}
        renderOption={autocompletePrefix ? undefined : renderHintOption}
        fullWidth={true}
        selectedOptions={selectedField ? [getOption(selectedField)] : []}
        onChange={(selectedOptions) => {
          handleFieldSelection(selectedOptions);
        }}
        onSearchChange={setSearchTerm}
        onFocus={() => setHasFocus(true)}
        onBlur={() => setHasFocus(false)}
        inputRef={setSearchInput}
        autoFocus={autoFocus}
        singleSelection={{ asPlainText: true }}
        isLoading={showLoadingState}
        isClearable
        isInvalid={!!errorMessage}
        isDisabled={disabled}
        rowHeight={30}
      />
    </>
  );
};
