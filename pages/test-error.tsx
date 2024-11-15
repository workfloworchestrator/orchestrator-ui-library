// Todo remove before merging to main
import React, { useState } from 'react';

import { NextPage } from 'next';

import {
    WfoJsonCodeBlock,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';
import { captureMessage, setUser } from '@sentry/core';

const TestErrorPage: NextPage = () => {
    const [apiResponse, setApiResponse] = useState({});

    // Todo: POC resolving the username -- place somewhere else
    const { session } = useWfoSession();
    const username = session?.user?.name ?? '';
    setUser({
        username,
    });

    const getDataFromApi = async () => {
        const response = await fetch('/api/test');
        const data = await response.json();
        setApiResponse(data);
    };

    return (
        <div>
            <h1>Test Error Page</h1>
            <p>This is a test error page.</p>
            <button
                onClick={() => {
                    getDataFromApi();
                }}
            >
                [api 500]
            </button>
            <button
                onClick={() => {
                    throw new Error('Error thrown by clicking on button');
                }}
            >
                [throw error]
            </button>
            <button
                onClick={() => captureMessage('Something went wrong', 'error')}
            >
                [direct sentry error]
            </button>
            <WfoJsonCodeBlock data={apiResponse} />
        </div>
    );
};

export default TestErrorPage;
