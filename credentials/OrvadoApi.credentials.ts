import type {
	Icon,
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class OrvadoApi implements ICredentialType {
	name = 'orvadoApi';
	displayName = 'Orvado API';
	icon: Icon = {
		light: 'file:../nodes/Orvado/orvado.svg',
		dark: 'file:../nodes/Orvado/orvado.dark.svg',
	};
	documentationUrl = 'https://docs.orvado.dev';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Orvado API key from https://orvado.dev/dashboard',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://orvado.dev/v1',
			required: true,
			description: 'Orvado OpenAI-compatible API base URL',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/models',
			method: 'GET',
		},
	};
}
