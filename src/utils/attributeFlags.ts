/** A boolean data attribute: there (empty) when on, left out when off. CSS selects it with `[data-name]`. */
export const toDataFlag = (isOn: boolean) => (isOn ? '' : undefined);

/** A boolean ARIA attribute: true when on, left out when off, instead of "false". */
export const toAriaFlag = (isOn: boolean) => (isOn ? true : undefined);
