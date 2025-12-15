import React from 'react';
import { useState } from 'react';

import { useTranslations } from 'next-intl';
import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { EuiFilePicker, EuiFormRow, EuiText } from '@elastic/eui';
import {
    useOrchestratorTheme,
    useUploadFileMutation,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getCommonFormFieldStyles } from './styles';

const cimUrlPath = '/cim';

type FileUploadFieldSchema = {
    allowed_file_types: string;
    url: string;
    filesize_limit: number;
};

export const SurfRfoLabel = () => {
    const t = useTranslations('pydanticForms.rfoUploadField');
    return <div>{t('rfoUploadLabel')}</div>;
};

export const SurfFileUploadField = ({
    onChange,
    pydanticFormField,
}: PydanticFormControlledElementProps) => {
    const t = useTranslations('pydanticForms.widgets.fileUpload');
    const { theme } = useOrchestratorTheme();
    const [uploadFile, { isLoading, reset }] = useUploadFileMutation();
    const [hasInValidFiletypes, setHasInValidFiletypes] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [hasFileToBig, setHasFileToBig] = useState(false);
    const { formRowStyle } = useWithOrchestratorTheme(getCommonFormFieldStyles);

    const { id, schema } = pydanticFormField;
    const {
        allowed_file_types: allowedMimeTypes,
        url,
        filesize_limit: fileSizeLimit,
    } = schema as FileUploadFieldSchema;
    const cimUrl = url.replace(cimUrlPath, '');

    const resetErrors = () => {
        setHasInValidFiletypes(false);
        setHasError(false);
        setHasFileToBig(false);
    };

    const getErrorText = (): string => {
        if (hasInValidFiletypes) {
            return t('invalidFiletype');
        }
        if (hasError) {
            return t('errorUploading');
        }
        if (hasFileToBig) {
            return t('fileToBig', { fileSizeLimit });
        }
        return '';
    };

    const handleUploadedFiles = (files: FileList | null) => {
        const file = files?.item(0) || null;

        if (!file) return;

        const { type, size } = file;

        if (allowedMimeTypes && !allowedMimeTypes.includes(type)) {
            resetErrors();
            setHasInValidFiletypes(true);
            return;
        } else if (size > fileSizeLimit) {
            resetErrors();
            setHasFileToBig(true);
            return;
        } else {
            uploadFile({ url: cimUrl, file })
                .then((response) => {
                    if (response.error) {
                        resetErrors();
                        setHasError(true);
                        return;
                    } else {
                        onChange(response.data.file_id);
                        resetErrors();
                    }
                })
                .catch((error) => {
                    resetErrors();
                    setHasError(true);
                    console.error(error);
                    return;
                });
            reset();
        }
    };

    return (
        <EuiFormRow css={formRowStyle} id={id} fullWidth>
            <>
                <EuiFilePicker
                    onChange={handleUploadedFiles}
                    isInvalid={hasError || hasInValidFiletypes || hasFileToBig}
                    display="large"
                    isLoading={isLoading}
                    initialPromptText={t('initialPromptText')}
                    multiple={false}
                    accept={allowedMimeTypes}
                />
                <EuiText size="s" color={theme.colors.subduedText}>
                    {t('supportedFileTypes')}
                </EuiText>
                <div
                    css={{
                        color: theme.colors.danger,
                        marginTop: theme.size.base,
                        marginLeft: theme.size.xs,
                        fontWeight: theme.font.weight.semiBold,
                    }}
                >
                    {getErrorText()}
                </div>
            </>
        </EuiFormRow>
    );
};
