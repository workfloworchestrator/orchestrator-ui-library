import type { PydanticFormField } from 'pydantic-forms';

export const getUniformsProps = <Props>(
    pydanticFormField: PydanticFormField,
) => {
    const fieldSchema = pydanticFormField.schema;
    return (fieldSchema?.uniforms as Props) || ({} as Props);
};
