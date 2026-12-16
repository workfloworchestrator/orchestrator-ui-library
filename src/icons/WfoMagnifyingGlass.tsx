import React, { FC } from 'react';

import { WfoIconProps } from './WfoIconProps';

export const WfoMagnifyingGlass: FC<WfoIconProps> = ({ width = 16, height = 16, color = 'currentColor' }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>icon/magnifying-glass</title>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </svg>
);
