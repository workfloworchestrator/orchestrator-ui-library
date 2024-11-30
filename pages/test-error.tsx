// Todo remove before closing ticket:
// https://github.com/workfloworchestrator/orchestrator-ui-library/issues/692
import React from 'react';

import { NextPage } from 'next';

import { useWfoErrorMonitoring } from '@orchestrator-ui/orchestrator-ui-components';

const TestErrorPage: NextPage = () => {
    const { reportError, reportMessage } = useWfoErrorMonitoring();

    return (
        <div>
            <h1>Test Error Page</h1>
            <p>This is a test error page.</p>

            {/* Error will be logged in the console of the browser and sent to sentry*/}
            <button
                onClick={() => {
                    throw new Error('Error thrown by clicking on button');
                }}
            >
                [throw error]
            </button>

            {/* Just a message for sentry, made the level ERROR manually, seems to no appear in the prio list in Sentry */}
            <button
                onClick={() => reportMessage('Something went wrong: MESSAGE')}
            >
                [direct sentry message]
            </button>

            {/* Exception will not be logged in the console of the browser, but will be sent to sentry */}
            <button
                onClick={() =>
                    reportError(new Error('Something went wrong: ERROR'))
                }
            >
                [direct sentry error]
            </button>
        </div>
    );
};

export default TestErrorPage;
