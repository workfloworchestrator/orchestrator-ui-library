import React from 'react';

import { render } from '@testing-library/react';

import { WfoHighlight } from './WfoHighlight';

const renderMarks = (text: string, search: string) => {
  const { container } = render(<WfoHighlight text={text} search={search} />);
  return {
    text: container.textContent,
    marks: [...container.querySelectorAll('mark')].map((mark) => mark.textContent),
  };
};

describe('WfoHighlight', () => {
  it('marks the first match in any case and keeps the text as it is', () => {
    expect(renderMarks('CESNET BB core link', 'bb')).toEqual({ text: 'CESNET BB core link', marks: ['BB'] });
  });

  it('marks only the first match', () => {
    expect(renderMarks('link to link', 'link')).toEqual({ text: 'link to link', marks: ['link'] });
  });

  it('marks nothing without a match or with an empty search', () => {
    expect(renderMarks('core link', 'node').marks).toEqual([]);
    expect(renderMarks('core link', '  ').marks).toEqual([]);
  });

  it('ignores spaces around the search and treats special characters as text', () => {
    expect(renderMarks('IP (v4) service', ' (v4) ').marks).toEqual(['(v4)']);
    expect(renderMarks('a.b', '.').marks).toEqual(['.']);
  });
});
