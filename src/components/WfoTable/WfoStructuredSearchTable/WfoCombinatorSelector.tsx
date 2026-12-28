import React from 'react';
import { toFlatOptionArray } from 'react-querybuilder';
import type { CombinatorSelectorProps } from 'react-querybuilder';

import { WfoToggleGroup, WfoToggleGroupItem } from '@/ui';

export const WfoCombinatorSelector = (props: CombinatorSelectorProps) => {
  if (props.rules.length < 2) return null;

  // The options can be a flat list or a list of option groups; the toggle shows them all side by side.
  const combinators = toFlatOptionArray(props.options);

  return (
    <WfoToggleGroup
      aria-label="Combinator"
      disallowEmptySelection
      value={[props.value || combinators[0].name]}
      onValueChange={([selectedCombinator]) => props.handleOnChange(selectedCombinator)}
    >
      {combinators.map((combinator) => (
        <WfoToggleGroupItem key={combinator.name} value={combinator.name}>
          {combinator.label}
        </WfoToggleGroupItem>
      ))}
    </WfoToggleGroup>
  );
};
