import React, { InputHTMLAttributes, MouseEvent, forwardRef, useRef } from 'react';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';

import { WfoMagnifyingGlass, WfoXCircleFill } from '@/icons';
import { joinClassNames } from '@/utils/joinClassNames';

import styles from './WfoSearchInput.module.css';

export type WfoSearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'placeholder' | 'children'> & {
  /** Placeholder of the field. Also its name for screen readers. */
  placeholder: string;
  /** Name of the clear button, for screen readers. */
  clearLabel: string;
  /** Called by the clear button: empty the value here. The field gets the focus back. */
  onClear?: () => void;
  /**
   * Shows the clear button. Default: when `value` is not empty.
   * Set it when the element in `render` keeps the value itself, like a Base UI `Combobox.Input`.
   */
  hasValue?: boolean;
  /** Replaces the `<input>`, for example `render={<Combobox.Input />}`. It gets the props and the look of the field. */
  render?: useRender.RenderProp;
  /** Replaces the clear `<button>`, for example `clearRender={<Combobox.Clear />}`. */
  clearRender?: useRender.RenderProp;
  /** On the outer element, for layout. */
  className?: string;
};

type WfoSearchInputClearProps = {
  label: string;
  render?: useRender.RenderProp;
  onClick: () => void;
};

const WfoSearchInputClear = ({ label, render, onClick }: WfoSearchInputClearProps) =>
  useRender({
    defaultTagName: 'button',
    render,
    props: {
      type: 'button',
      'aria-label': label,
      className: styles.clearButton,
      // Like the Base UI Combobox: not in the Tab order, so the field stays the one stop.
      tabIndex: -1,
      // Keeps the focus in the field.
      onMouseDown: (event: MouseEvent) => event.preventDefault(),
      onClick,
      children: <WfoXCircleFill width={24} height={24} color="currentColor" />,
    },
  });

/**
 * A text field to search with: a magnifying glass, the field and a button that empties it.
 * Takes every native `<input>` prop; `className` goes on the outer element.
 */
export const WfoSearchInput = forwardRef<HTMLInputElement, WfoSearchInputProps>(
  ({ placeholder, clearLabel, onClear, hasValue, render, clearRender, className, ...inputProps }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const input = useRender({
      defaultTagName: 'input',
      render,
      ref: [ref, inputRef],
      props: mergeProps<'input'>(
        { type: 'search', placeholder, 'aria-label': placeholder, className: styles.input },
        inputProps,
      ),
    });
    const isClearShown = hasValue ?? (inputProps.value !== undefined && String(inputProps.value) !== '');

    return (
      <div className={joinClassNames(styles.root, className)}>
        <span aria-hidden="true" className={styles.icon}>
          <WfoMagnifyingGlass />
        </span>
        {input}
        {isClearShown && (
          <WfoSearchInputClear
            label={clearLabel}
            render={clearRender}
            onClick={() => {
              onClear?.();
              inputRef.current?.focus();
            }}
          />
        )}
      </div>
    );
  },
);
WfoSearchInput.displayName = 'WfoSearchInput';
