import React from 'react';
import type { CombinatorSelectorProps } from 'react-querybuilder';

import { WfoToggleGroup, WfoToggleGroupItem } from '@/ui';

export const WfoCombinatorSelector = (props: CombinatorSelectorProps) => {
  if (props.rules.length < 2) return null;

  const options = props.options.map((option) => ({
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore This seems to be a typing error in the react-querybuilde library. Option.name does exist
    id: option.name as string,
    label: option.label,
  }));

  return (
    <WfoToggleGroup
      aria-label="Combinator"
      disallowEmptySelection
      value={[props.value || options[0].id]}
      onValueChange={([selectedCombinator]) => props.handleOnChange(selectedCombinator)}
    >
      {options.map((option) => (
        <WfoToggleGroupItem key={option.id} value={option.id}>
          {option.label}
        </WfoToggleGroupItem>
      ))}
    </WfoToggleGroup>
  );
};
