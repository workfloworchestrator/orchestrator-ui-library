import { ValueOverrideFunction } from '@orchestrator-ui/orchestrator-ui-components';

const SPEED_OF_LIGHT_PER_S = 299792.458;

export const wavelengthRenderFunction: ValueOverrideFunction = ({ value }) => {
    if (value === null || value === undefined) {
        return null;
    }

    const wavelength = Number(value);

    if (isNaN(wavelength)) return String(value);

    const frequency = (SPEED_OF_LIGHT_PER_S / wavelength).toFixed(2);

    return `${wavelength}nm (${frequency}THz)`;
};
