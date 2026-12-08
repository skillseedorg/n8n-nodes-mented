import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

// Mented's public AI readiness check for apps. No account or API key; limited per IP address.
const ENDPOINT = 'https://app.trymented.com/api/apps/agent-ready';
const REPORT_URL = 'https://trymented.com/agent-ready?id=';

export class Mented implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Mented',
		name: 'mented',
		icon: { light: 'file:mented.svg', dark: 'file:mented.dark.svg' },
		group: ['transform'],
		version: [1],
		subtitle: '={{"Check " + $parameter["url"]}}',
		description: 'Check whether a website is ready for AI agents and AI search',
		defaults: {
			name: 'Mented',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Check Website',
						value: 'checkWebsite',
						action: 'Check a website for AI agent readiness',
						description:
							'Score a website out of 100 for AI agents and AI search, with every check and how to fix it',
					},
				],
				default: 'checkWebsite',
			},
			{
				displayName: 'Website',
				name: 'url',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'example.com',
				description:
					'The address of the website to check. Mented reads its public pages and files, the way AI crawlers do.',
				displayOptions: {
					show: {
						operation: ['checkWebsite'],
					},
				},
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						operation: ['checkWebsite'],
					},
				},
				options: [
					{
						displayName: 'Include Fix Instructions',
						name: 'includeInstructions',
						type: 'boolean',
						default: true,
						description:
							'Whether to include every fix as step-by-step Markdown that you can pass to a coding agent',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const url = (this.getNodeParameter('url', itemIndex) as string).trim();
				if (!url) {
					throw new NodeOperationError(this.getNode(), 'Enter the address of a website to check', {
						itemIndex,
					});
				}
				const options = this.getNodeParameter('options', itemIndex, {}) as IDataObject;
				// On unless turned off under Options.
				const includeInstructions = options.includeInstructions !== false;

				const response = (await this.helpers.httpRequest({
					method: 'POST',
					url: ENDPOINT,
					headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
					body: { url, client: 'n8n' },
					json: true,
					timeout: 120000,
				})) as IDataObject;

				const result = response.result as IDataObject | undefined;
				if (!result) {
					throw new NodeOperationError(this.getNode(), 'Mented returned no result for this website', {
						itemIndex,
					});
				}

				const data: IDataObject = {
					...result,
					reportUrl: `${REPORT_URL}${encodeURIComponent(String(result.id))}`,
					cached: response.cached === true,
				};
				if (!includeInstructions) delete data.instructions;

				returnData.push({ json: data, pairedItem: { item: itemIndex } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: itemIndex },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex });
				}
				// Mented's errors are JSON: { error: "<code>", message: "<safe to show>" }.
				const body = (error as JsonObject & { response?: { body?: IDataObject } }).response?.body;
				const message = typeof body?.message === 'string' ? body.message : undefined;
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex, message });
			}
		}

		return [returnData];
	}
}
