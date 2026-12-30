import crypto from 'crypto';
import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError, sleep } from 'n8n-workflow';
import type { JsonObject } from 'n8n-workflow';

export class Orvado implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Orvado',
		name: 'orvado',
		icon: { light: 'file:orvado.svg', dark: 'file:orvado.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Generate AI videos (Kling 4.0, MAGI-2, Seedance 2.6, Runway Gen-4.5), images (GPT Image 2.6, Nano Banana 3), and chat completions via Orvado API',
		defaults: {
			name: 'Orvado',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'orvadoApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Video', value: 'video' },
					{ name: 'Image', value: 'image' },
					{ name: 'Chat', value: 'chat' },
					{ name: 'Catalog', value: 'catalog' },
				],
				default: 'video',
			},
			// Video operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['video'] } },
				options: [
					{
						name: 'Generate',
						value: 'generate',
						description: 'Submit an async video task and optionally wait until completion',
						action: 'Generate a video',
					},
					{
						name: 'Get Video Task',
						value: 'getTask',
						description: 'Fetch status and result URLs for an existing video task ID',
						action: 'Get a video task',
					},
				],
				default: 'generate',
			},
			// Image operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['image'] } },
				options: [
					{
						name: 'Generate',
						value: 'generate',
						description: 'Generate images with GPT Image 2.6 or Nano Banana',
						action: 'Generate an image',
					},
				],
				default: 'generate',
			},
			// Chat operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['chat'] } },
				options: [
					{
						name: 'Create Chat Completion',
						value: 'complete',
						description: 'Send a prompt to GPT-6, Claude 5.5, or Gemini 4',
						action: 'Create a chat completion',
					},
				],
				default: 'complete',
			},
			// Catalog operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['catalog'] } },
				options: [
					{
						name: 'List Live Pricing',
						value: 'pricing',
						description: 'Fetch live retail models and USD prices from /v1/pricing',
						action: 'List live pricing',
					},
				],
				default: 'pricing',
			},
			// Video Generate parameters
			{
				displayName: 'Model',
				name: 'videoModel',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				options: [
					{ name: 'Kling 4.0 (720p/1080p)', value: 'kling-4.0' },
					{ name: 'Kling 4.0 Flash (720p)', value: 'kling-4.0-flash' },
					{ name: 'Kling 4.5 Preview (480p)', value: 'kling-4.5-preview' },
					{ name: 'MAGI-2 (1080p)', value: 'magi-2' },
					{ name: 'Runway Gen-4 Turbo (720p)', value: 'runway-gen-4-turbo' },
					{ name: 'Runway Gen-4.5 (720p)', value: 'runway-gen-4.5' },
					{ name: 'Seedance 2.0', value: 'seedance-2.0' },
					{ name: 'Seedance 2.0 Fast', value: 'seedance-2.0-fast' },
					{ name: 'Seedance 2.0 Mini', value: 'seedance-2.0-mini' },
					{ name: 'Seedance 2.5', value: 'seedance-2.5' },
					{ name: 'Seedance 2.6 (720p/1080p/4K)', value: 'seedance-2.6' },
					{ name: 'Seedance 2.6 Flash (720p/1080p)', value: 'seedance-2.6-flash' },
				],
				default: 'kling-4.0',
			},
			{
				displayName: 'Prompt',
				name: 'videoPrompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				default: '',
				description: 'Text prompt describing the video to generate',
			},
			{
				displayName: 'Duration (Seconds)',
				name: 'duration',
				type: 'number',
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				default: 5,
			},
			{
				displayName: 'Resolution',
				name: 'resolution',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				options: [
					{ name: '480p', value: '480p' },
					{ name: '720p', value: '720p' },
					{ name: '1080p', value: '1080p' },
					{ name: '4K', value: '4k' },
				],
				default: '720p',
			},
			{
				displayName: 'Aspect Ratio',
				name: 'aspectRatio',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				options: [
					{ name: '16:9', value: '16:9' },
					{ name: '9:16', value: '9:16' },
					{ name: '1:1', value: '1:1' },
					{ name: '4:3', value: '4:3' },
				],
				default: '16:9',
			},
			{
				displayName: 'Wait for Completion',
				name: 'waitForCompletion',
				type: 'boolean',
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				default: true,
				description: 'Whether to poll /v1/async/videos/{ID} until the video finishes',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add option',
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				default: {},
				options: [
					{
						displayName: 'First Frame Image URL',
						name: 'firstFrameUrl',
						type: 'string',
						default: '',
						description: 'Public HTTP(S) image URL for image-to-video generation',
					},
					{
						displayName: 'Max Wait (Seconds)',
						name: 'maxWaitSeconds',
						type: 'number',
						default: 300,
						description: 'How long to poll when Wait for Completion is on',
					},
				],
			},
			// Hidden: these moved into Additional Options in 0.1.4. Workflows saved with 0.1.3 or
			// earlier still store them at the top level, and n8n drops values of undeclared fields.
			{
				displayName: 'First Frame Image URL',
				name: 'firstFrameUrl',
				type: 'hidden',
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				default: '',
			},
			{
				displayName: 'Max Wait (Seconds)',
				name: 'maxWaitSeconds',
				type: 'hidden',
				displayOptions: { show: { resource: ['video'], operation: ['generate'] } },
				default: 300,
			},
			// Video Get Task parameters
			{
				displayName: 'Task ID',
				name: 'taskId',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['video'], operation: ['getTask'] } },
				default: '',
				description: 'Orvado async video task ID (e.g. at_...)',
			},
			// Image Generate parameters
			{
				displayName: 'Model',
				name: 'imageModel',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['image'], operation: ['generate'] } },
				options: [
					{ name: 'GPT Image 2.5 Flare', value: 'gpt-image-2.5-flare' },
					{ name: 'GPT Image 2.5 Sunburst', value: 'gpt-image-2.5-sunburst' },
					{ name: 'GPT Image 2.6 Flare', value: 'gpt-image-2.6-flare' },
					{ name: 'GPT Image 2.6 Sunburst', value: 'gpt-image-2.6-sunburst' },
					{ name: 'Nano Banana 2', value: 'nano-banana-2' },
					{ name: 'Nano Banana 2 Lite', value: 'nano-banana-2-lite' },
					{ name: 'Nano Banana 2.1', value: 'nano-banana-2.1' },
					{ name: 'Nano Banana 3', value: 'nano-banana-3' },
					{ name: 'Nano Banana Pro', value: 'nano-banana-pro' },
				],
				default: 'gpt-image-2.6-sunburst',
			},
			{
				displayName: 'Prompt',
				name: 'imagePrompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				displayOptions: { show: { resource: ['image'], operation: ['generate'] } },
				default: '',
			},
			{
				displayName: 'Size',
				name: 'imageSize',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['image'], operation: ['generate'] } },
				options: [
					{ name: '1024x1024 (1K Square)', value: '1024x1024' },
					{ name: '1024x1536 (1K Portrait)', value: '1024x1536' },
					{ name: '1536x1024 (1K Landscape)', value: '1536x1024' },
					{ name: '2048x2048 (2K Square)', value: '2048x2048' },
					{ name: '3840x2160 (4K 16:9)', value: '3840x2160' },
				],
				default: '1024x1024',
			},
			{
				displayName: 'Quality',
				name: 'imageQuality',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['image'], operation: ['generate'] } },
				options: [
					{ name: 'Auto', value: 'auto' },
					{ name: 'Low', value: 'low' },
					{ name: 'Medium', value: 'medium' },
					{ name: 'High', value: 'high' },
				],
				default: 'auto',
			},
			{
				displayName: 'Count (N)',
				name: 'imageCount',
				type: 'number',
				required: true,
				displayOptions: { show: { resource: ['image'], operation: ['generate'] } },
				default: 1,
			},
			// Chat Completion parameters
			{
				displayName: 'Model',
				name: 'chatModel',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['chat'], operation: ['complete'] } },
				options: [
					{ name: 'Claude Opus 5.5', value: 'claude-opus-5-5' },
					{ name: 'Claude Sonnet 5.5', value: 'claude-sonnet-5-5' },
					{ name: 'Gemini 3.8 Flash', value: 'gemini-3.8-flash' },
					{ name: 'Gemini 4 Hydrogen', value: 'gemini-4-hydrogen' },
					{ name: 'Gemini 4 Neon', value: 'gemini-4-neon' },
					{ name: 'GPT-6 Astra', value: 'gpt-6-astra' },
					{ name: 'GPT-6.1 Sol', value: 'gpt-6.1-sol' },
					{ name: 'GPT-6.3 Astra', value: 'gpt-6.3-astra' },
				],
				default: 'gpt-6.1-sol',
			},
			{
				displayName: 'Prompt',
				name: 'chatPrompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				displayOptions: { show: { resource: ['chat'], operation: ['complete'] } },
				default: '',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add option',
				displayOptions: { show: { resource: ['chat'], operation: ['complete'] } },
				default: {},
				options: [
					{
						displayName: 'System Prompt',
						name: 'systemPrompt',
						type: 'string',
						typeOptions: { rows: 2 },
						default: '',
					},
				],
			},
			// Hidden for workflows saved with 0.1.3 or earlier, see above.
			{
				displayName: 'System Prompt',
				name: 'systemPrompt',
				type: 'hidden',
				displayOptions: { show: { resource: ['chat'], operation: ['complete'] } },
				default: '',
			},
			// Catalog parameters
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add option',
				displayOptions: { show: { resource: ['catalog'], operation: ['pricing'] } },
				default: {},
				options: [
					{
						displayName: 'Modality Filter',
						name: 'modalityFilter',
						type: 'options',
						options: [
							{ name: 'All', value: '' },
							{ name: 'Video', value: 'video' },
							{ name: 'Image', value: 'image' },
							{ name: 'Text', value: 'text' },
						],
						default: '',
					},
				],
			},
			// Hidden for workflows saved with 0.1.3 or earlier, see above.
			{
				displayName: 'Modality Filter',
				name: 'modalityFilter',
				type: 'hidden',
				displayOptions: { show: { resource: ['catalog'], operation: ['pricing'] } },
				default: '',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('orvadoApi');
		const baseUrl = String(credentials.baseUrl || 'https://orvado.dev/v1').replace(/\/+$/, '');

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const options = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

				if (resource === 'video' && operation === 'generate') {
					const model = this.getNodeParameter('videoModel', i) as string;
					const prompt = this.getNodeParameter('videoPrompt', i) as string;
					const duration = this.getNodeParameter('duration', i) as number;
					const resolution = this.getNodeParameter('resolution', i) as string;
					const aspectRatio = this.getNodeParameter('aspectRatio', i) as string;
					const firstFrameUrl = (options.firstFrameUrl ??
						this.getNodeParameter('firstFrameUrl', i)) as string;
					const waitForCompletion = this.getNodeParameter('waitForCompletion', i) as boolean;

					const body: IDataObject = {
						model,
						prompt,
						duration,
						resolution,
						aspect_ratio: aspectRatio,
					};
					if (firstFrameUrl.trim()) {
						body.content = [
							{ type: 'image_url', image_url: { url: firstFrameUrl.trim() }, role: 'first_frame' },
						];
					}

					const idempotencyKey = `n8n-${crypto.randomUUID()}`;
					let task = (await this.helpers.httpRequestWithAuthentication.call(this, 'orvadoApi', {
						method: 'POST',
						url: `${baseUrl}/async/videos`,
						headers: { 'Idempotency-Key': idempotencyKey },
						body,
						json: true,
					})) as IDataObject;

					if (waitForCompletion && task.id) {
						const maxWaitSeconds = (options.maxWaitSeconds ??
							this.getNodeParameter('maxWaitSeconds', i)) as number;
						const deadline = Date.now() + maxWaitSeconds * 1000;
						while (Date.now() < deadline) {
							const status = String(task.status || '');
							if (['completed', 'failed', 'cancelled'].includes(status)) {
								break;
							}
							await sleep(5000);
							task = (await this.helpers.httpRequestWithAuthentication.call(this, 'orvadoApi', {
								method: 'GET',
								url: `${baseUrl}/async/videos/${encodeURIComponent(String(task.id))}`,
								json: true,
							})) as IDataObject;
						}
					}

					returnData.push({ json: task, pairedItem: { item: i } });
				} else if (resource === 'video' && operation === 'getTask') {
					const taskId = this.getNodeParameter('taskId', i) as string;
					const task = (await this.helpers.httpRequestWithAuthentication.call(this, 'orvadoApi', {
						method: 'GET',
						url: `${baseUrl}/async/videos/${encodeURIComponent(taskId.trim())}`,
						json: true,
					})) as IDataObject;
					returnData.push({ json: task, pairedItem: { item: i } });
				} else if (resource === 'image' && operation === 'generate') {
					const model = this.getNodeParameter('imageModel', i) as string;
					const prompt = this.getNodeParameter('imagePrompt', i) as string;
					const size = this.getNodeParameter('imageSize', i) as string;
					const quality = this.getNodeParameter('imageQuality', i) as string;
					const n = this.getNodeParameter('imageCount', i) as number;

					const resp = (await this.helpers.httpRequestWithAuthentication.call(this, 'orvadoApi', {
						method: 'POST',
						url: `${baseUrl}/images/generations`,
						// Ask for links: without this the API can return base64, which video nodes cannot use.
						body: { model, prompt, size, quality, n, response_format: 'url' },
						json: true,
					})) as IDataObject;
					returnData.push({ json: resp, pairedItem: { item: i } });
				} else if (resource === 'chat' && operation === 'complete') {
					const model = this.getNodeParameter('chatModel', i) as string;
					const systemPrompt = (options.systemPrompt ??
						this.getNodeParameter('systemPrompt', i)) as string;
					const prompt = this.getNodeParameter('chatPrompt', i) as string;

					const messages: IDataObject[] = [];
					if (systemPrompt.trim()) {
						messages.push({ role: 'system', content: systemPrompt.trim() });
					}
					messages.push({ role: 'user', content: prompt });

					const resp = (await this.helpers.httpRequestWithAuthentication.call(this, 'orvadoApi', {
						method: 'POST',
						url: `${baseUrl}/chat/completions`,
						body: { model, messages },
						json: true,
					})) as IDataObject;
					returnData.push({ json: resp, pairedItem: { item: i } });
				} else if (resource === 'catalog' && operation === 'pricing') {
					const modality = (options.modalityFilter ??
						this.getNodeParameter('modalityFilter', i)) as string;
					const qs: IDataObject = {};
					if (modality) {
						qs.modality = modality;
					}
					const resp = (await this.helpers.httpRequestWithAuthentication.call(this, 'orvadoApi', {
						method: 'GET',
						url: `${baseUrl}/pricing`,
						qs,
						json: true,
					})) as IDataObject;
					returnData.push({ json: resp, pairedItem: { item: i } });
				} else {
					throw new NodeOperationError(
						this.getNode(),
						`Unsupported resource/operation: ${resource}/${operation}`,
						{ itemIndex: i },
					);
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
