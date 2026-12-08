import React from 'react';

import type { PydanticFormField } from 'pydantic-forms';

import { render } from '@testing-library/react';

import { WfoSummary } from './WfoSummary';

jest.mock('pydantic-forms', () => ({
  useGetConfig: () => ({}),
  useLabelProvider: () => ({ data: undefined }),
}));
jest.mock('@/hooks', () => ({ useWithOrchestratorTheme: () => ({}) }));
jest.mock('@/utils', () => ({
  ...jest.requireActual('@/utils/strings'),
  ...jest.requireActual('@/utils/sanitizeHtml'),
}));

const renderSummary = (value: string) => {
  const pydanticFormField = {
    id: 'summary',
    title: 'Summary',
    schema: { uniforms: { data: { headers: [], labels: ['mail'], columns: [[value]] } } },
  } as unknown as PydanticFormField;

  return render(<WfoSummary pydanticFormField={pydanticFormField} />);
};

describe('WfoSummary html values', () => {
  it('renders an html document as html', () => {
    const { container } = renderSummary('<!doctype html><html><body><p>Dear <b>customer</b></p></body></html>');

    expect(container.querySelector('.emailMessage b')).toHaveTextContent('customer');
  });

  it('does not render event handlers from an html document', () => {
    const { container } = renderSummary('<!doctype html><html><body><img src="x" onerror="alert(1)"></body></html>');

    expect(container.querySelector('.emailMessage img')).not.toHaveAttribute('onerror');
  });
});
