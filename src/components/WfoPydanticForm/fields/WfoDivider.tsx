import React from 'react';

import type { PydanticFormElement } from 'pydantic-forms';

import { WfoSeparator } from '@/ui';

export const WfoDivider: PydanticFormElement = ({ pydanticFormField }) => (
  <WfoSeparator data-testid={pydanticFormField.id} id={pydanticFormField.id} />
);
