import {defineEnvVars} from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    API_URL: {
        schema: (value) => value ?? 'http://localhost:3000',
    },
    REALTIME_URL: {
        public: true,
        schema: (value) => value ?? 'ws://localhost:3001',
    },
});
