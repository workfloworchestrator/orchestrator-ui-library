import React from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useEngineStatusSubmitGuard } from './useEngineStatusSubmitGuard';

const mockIsEngineRunningNow = jest.fn();

jest.mock('./useCheckEngineStatus', () => ({
  useCheckEngineStatus: () => ({ isEngineRunningNow: mockIsEngineRunningNow }),
}));

const onSubmit = jest.fn();

// Shaped like the footers: the guarded element is a child of the <form> that react-hook-form submits.
const GuardedForm = () => {
  const { containerRef } = useEngineStatusSubmitGuard();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div ref={containerRef} data-testid="footer">
        <input aria-label="field" defaultValue="typed value" />
        <button type="submit">Submit</button>
      </div>
    </form>
  );
};

const submitForm = () => {
  fireEvent.submit(screen.getByTestId('footer').closest('form') as HTMLFormElement);
};

describe('useEngineStatusSubmitGuard', () => {
  it('lets the submit through when the engine is running', async () => {
    mockIsEngineRunningNow.mockResolvedValue(true);
    render(<GuardedForm />);

    submitForm();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(mockIsEngineRunningNow).toHaveBeenCalledTimes(1);
  });

  it('blocks the submit, keeps the form and its values, and never reaches the form handler when paused', async () => {
    mockIsEngineRunningNow.mockResolvedValue(false);
    render(<GuardedForm />);

    submitForm();

    await waitFor(() => expect(mockIsEngineRunningNow).toHaveBeenCalled());
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText('field')).toHaveValue('typed value');
    expect(screen.getByText('Submit')).toBeInTheDocument();
  });

  it('submits once when the user submits twice while the engine status is still being fetched', async () => {
    let resolveEngineStatus: (isRunning: boolean) => void = () => {};
    mockIsEngineRunningNow.mockReturnValue(
      new Promise<boolean>((resolve) => {
        resolveEngineStatus = resolve;
      }),
    );
    render(<GuardedForm />);

    submitForm();
    submitForm();
    resolveEngineStatus(true);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(mockIsEngineRunningNow).toHaveBeenCalledTimes(1);
  });

  it('guards a submit button click as well', async () => {
    mockIsEngineRunningNow.mockResolvedValue(false);
    render(<GuardedForm />);

    fireEvent.click(screen.getByText('Submit'));

    await waitFor(() => expect(mockIsEngineRunningNow).toHaveBeenCalled());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('lets the submit through when the status check fails, instead of locking the form', async () => {
    mockIsEngineRunningNow.mockRejectedValue(new Error('engine status unavailable'));
    render(<GuardedForm />);

    submitForm();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});
