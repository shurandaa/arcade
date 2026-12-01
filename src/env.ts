import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_URL: {
		description: 'Base URL of arcade-api, for example https://shurandaa-arcade-api.onrender.com',
		schema: (value) => (value || 'http://localhost:3000').replace(/\/+$/, '')
	}
});
