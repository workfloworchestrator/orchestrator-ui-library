import { css } from '@emotion/react';

export const getSurfObjectFieldStyles = () => {
    const surfObjectFieldStyles = css({
        width: '100%',
        '& > div': {
            width: '100%',
        },
    });
    return {
        surfObjectFieldStyles,
    };
};
