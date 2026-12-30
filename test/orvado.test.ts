import { expect, test } from 'bun:test';
import { NodeHelpers } from 'n8n-workflow';
import type { IDataObject, INode, INodeParameters } from 'n8n-workflow';
import { Orvado } from '../nodes/Orvado/Orvado.node';

// Resolves parameters the way n8n does when it loads a saved workflow: undeclared fields are dropped.
async function run(parameters: INodeParameters): Promise<IDataObject> {
	const orvado = new Orvado();
	const node: INode = {
		id: '1',
		name: 'Orvado',
		type: 'n8n-nodes-orvado.orvado',
		typeVersion: 1,
		position: [0, 0],
		parameters,
	};
	const resolved = NodeHelpers.getNodeParameters(
		orvado.description.properties,
		parameters,
		true,
		false,
		node,
		orvado.description,
	) as INodeParameters;
	let request: IDataObject = {};
	const context = {
		getInputData: () => [{ json: {} }],
		getCredentials: async () => ({ baseUrl: 'https://example.test/v1' }),
		getNode: () => node,
		continueOnFail: () => false,
		getNodeParameter: (name: string, _item: number, fallback?: unknown) => {
			const value = resolved[name] ?? fallback;
			if (value === undefined) throw new Error(`Could not get parameter: ${name}`);
			return value;
		},
		helpers: {
			httpRequestWithAuthentication: async (_credential: string, options: IDataObject) => {
				request = options;
				return { id: 'at_1', status: 'completed' };
			},
		},
	};
	await orvado.execute.call(context as never);
	return request;
}

const video = { resource: 'video', operation: 'generate', videoPrompt: 'a mug', waitForCompletion: false };
const firstFrame = [
	{ type: 'image_url', image_url: { url: 'https://example.test/a.png' }, role: 'first_frame' },
];

test('first frame from Additional Options reaches the API', async () => {
	const request = await run({
		...video,
		additionalOptions: { firstFrameUrl: 'https://example.test/a.png' },
	});
	expect((request.body as IDataObject).content).toEqual(firstFrame);
});

test('first frame saved by 0.1.3 at the top level still reaches the API', async () => {
	const request = await run({ ...video, firstFrameUrl: 'https://example.test/a.png' });
	expect((request.body as IDataObject).content).toEqual(firstFrame);
});

test('text to video sends no first frame', async () => {
	const request = await run(video);
	expect((request.body as IDataObject).content).toBeUndefined();
	expect((request.body as IDataObject).model).toBe('kling-4.0');
});

test('system prompt works in both places, and the new place wins', async () => {
	const chat = { resource: 'chat', operation: 'complete', chatPrompt: 'hi' };
	const system = async (extra: INodeParameters) =>
		((await run({ ...chat, ...extra })).body as { messages: IDataObject[] }).messages[0].content;
	expect(await system({ systemPrompt: 'old' })).toBe('old');
	expect(await system({ additionalOptions: { systemPrompt: 'new' } })).toBe('new');
	expect(await system({ systemPrompt: 'old', additionalOptions: { systemPrompt: 'new' } })).toBe('new');
	expect(await system({})).toBe('hi');
});

test('modality filter works in both places', async () => {
	const catalog = { resource: 'catalog', operation: 'pricing' };
	expect((await run({ ...catalog, modalityFilter: 'video' })).qs).toEqual({ modality: 'video' });
	expect((await run({ ...catalog, additionalOptions: { modalityFilter: 'image' } })).qs).toEqual({
		modality: 'image',
	});
	expect((await run(catalog)).qs).toEqual({});
});
