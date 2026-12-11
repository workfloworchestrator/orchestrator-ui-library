import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ThemeBuilder } from './ThemeBuilder';
import { readContrastChecks } from './readContrastChecks';

jest.mock('./readContrastChecks');

const readContrastChecksMock = jest.mocked(readContrastChecks);
const PASSING_CHECKS = [
  { modeLabel: 'Light', pairLabel: 'button text on primary', ratio: 5.4 },
  { modeLabel: 'Dark', pairLabel: 'primary on page background', ratio: 7.1 },
];
const FAILING_CHECKS = [
  { modeLabel: 'Light', pairLabel: 'button text on primary', ratio: 1.43 },
  { modeLabel: 'Dark', pairLabel: 'primary on page background', ratio: 7.1 },
];

// The defaults come from the page (tokens.css in Storybook), so the test gives the page the same.
let defaultsStyle: HTMLStyleElement;
beforeEach(() => {
  defaultsStyle = document.createElement('style');
  defaultsStyle.textContent =
    ':root { --wfo-base-color-primary: #0b64dd; --wfo-base-space: 8px; --wfo-base-radius: 8px; --wfo-base-font-size: 1rem; }';
  document.head.appendChild(defaultsStyle);
  readContrastChecksMock.mockReturnValue(PASSING_CHECKS);
});
afterEach(() => {
  defaultsStyle.remove();
  document.documentElement.removeAttribute('style');
});

const getRootStyleValue = (cssName: string) => document.documentElement.style.getPropertyValue(cssName);
const getCssBox = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'CSS for your own file' });

describe('ThemeBuilder', () => {
  it('says there is nothing to copy before a change', () => {
    render(<ThemeBuilder />);

    expect(getCssBox()).toHaveValue('Nothing to copy: change a value first.');
    expect(screen.getByRole('button', { name: 'Copy CSS' })).toBeDisabled();
  });

  it('sets the base space on <html> and shows only that token in the CSS box', async () => {
    const user = userEvent.setup();
    render(<ThemeBuilder />);

    await user.clear(screen.getByLabelText('Space (px)'));
    await user.type(screen.getByLabelText('Space (px)'), '4');

    expect(getRootStyleValue('--wfo-base-space')).toBe('4px');
    expect(getCssBox()).toHaveValue(':root {\n  --wfo-base-space: 4px;\n}');
  });

  it('marks a value out of range as invalid, explains it, and keeps the default', async () => {
    const user = userEvent.setup();
    render(<ThemeBuilder />);
    const spaceField = screen.getByLabelText('Space (px)');

    await user.clear(spaceField);
    await user.type(spaceField, '20');

    expect(spaceField).toBeInvalid();
    expect(spaceField).toHaveAccessibleDescription(/Use 2 to 16/);
    expect(getRootStyleValue('--wfo-base-space')).toBe('');

    await user.clear(spaceField);
    await user.type(spaceField, '4');

    expect(spaceField).toBeValid();
    expect(spaceField).not.toHaveAccessibleDescription();
  });

  it('marks a bad color as invalid and explains it', async () => {
    const user = userEvent.setup();
    render(<ThemeBuilder />);
    const colorField = screen.getByLabelText('Primary color');

    await user.clear(colorField);
    await user.type(colorField, '#c0');

    expect(colorField).toBeInvalid();
    expect(colorField).toHaveAccessibleDescription(/Use a CSS color/);
  });

  it('sets the base primary color from the text field', async () => {
    const user = userEvent.setup();
    render(<ThemeBuilder />);

    await user.clear(screen.getByLabelText('Primary color'));
    await user.type(screen.getByLabelText('Primary color'), '#c01c28');

    expect(getRootStyleValue('--wfo-base-color-primary')).toBe('#c01c28');
    expect(getCssBox()).toHaveValue(':root {\n  --wfo-base-color-primary: #c01c28;\n}');
  });

  it('removes the base tokens from <html> when the story is left', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<ThemeBuilder />);
    await user.clear(screen.getByLabelText('Radius (px)'));
    await user.type(screen.getByLabelText('Radius (px)'), '0');
    expect(getRootStyleValue('--wfo-base-radius')).toBe('0px');

    unmount();

    expect(getRootStyleValue('--wfo-base-radius')).toBe('');
  });

  describe('contrast warnings', () => {
    it('shows one text warning per failing pair, with the mode and the ratio, in a polite live region', async () => {
      const user = userEvent.setup();
      readContrastChecksMock.mockReturnValue(FAILING_CHECKS);
      render(<ThemeBuilder />);

      await user.clear(screen.getByLabelText('Primary color'));
      await user.type(screen.getByLabelText('Primary color'), '#ffd400');

      const warningRegion = screen.getByRole('status', { name: 'Contrast warnings' });
      expect(warningRegion).toHaveAttribute('aria-live', 'polite');
      expect(warningRegion).toHaveTextContent('Light: button text on primary 1.4:1, needs 4.5:1');
      expect(warningRegion).not.toHaveTextContent('Dark');
    });
  });

  describe('Copy CSS', () => {
    const changeSpace = async (user: ReturnType<typeof userEvent.setup>) => {
      await user.clear(screen.getByLabelText('Space (px)'));
      await user.type(screen.getByLabelText('Space (px)'), '4');
    };

    it('copies the CSS and says "Copied" in a live region', async () => {
      const user = userEvent.setup();
      const writeText = jest.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
      render(<ThemeBuilder />);
      await changeSpace(user);

      await user.click(screen.getByRole('button', { name: 'Copy CSS' }));

      expect(writeText).toHaveBeenCalledWith(':root {\n  --wfo-base-space: 4px;\n}');
      expect(await screen.findByRole('status', { name: 'Copy status' })).toHaveTextContent('Copied');
      expect(screen.getByRole('status', { name: 'Copy status' })).toHaveAttribute('aria-live', 'polite');
    });

    it('tells you to copy by hand when the clipboard fails', async () => {
      const user = userEvent.setup();
      jest.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
      render(<ThemeBuilder />);
      await changeSpace(user);

      await user.click(screen.getByRole('button', { name: 'Copy CSS' }));

      expect(await screen.findByRole('status', { name: 'Copy status' })).toHaveTextContent(
        'Copy failed: select the text and copy it',
      );
    });
  });
});
