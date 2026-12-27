import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import eslint from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import tseslint from 'typescript-eslint';

const TYPESCRIPT_PROJECTS = [
	'./tsconfig.json',
	'./tsconfig.client.json',
	'./tsconfig.web.json',
	'./tsconfig.browser-tests.json'
];

const FILES_THAT_MOUNT_A_COMPONENT = [
	'src/cardPages/client/cardPage.ts',
	'src/page/client/mapServerProductSwitch.ts',
	'src/vision/client/visionClient.ts',
	'src/web/recentFoldersDialog.ts'
];

const SRC_FOLDERS = readdirSync(join(import.meta.dirname, 'src'), { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name);

const FOLDER_IMPORT_RULES = [
	{
		regex: '/map/',
		importers: ['map', 'list', 'hosts'],
		message:
			'Only the product backlog and the hosts import the story map. Shared code goes in src/cardPages/.'
	},
	{
		regex: '/hosts/',
		importers: ['hosts', 'web'],
		message: 'Only the command line, the package entry and the website import the hosts.'
	},
	{ regex: '/web/', importers: ['web'], message: 'Nothing imports the website code.' },
	{ regex: '/test/', importers: [], message: 'Source code does not import test code.' }
];

const BROWSER_CODE_RULE = {
	regex: '/client/',
	message: 'Only browser code imports browser code.'
};

const FOLDERS_OTHERS_BUILD_ON = { files: '', markdown: '', page: '(?!markdown/)' };

function buildsOnNothingElse(folder) {
	if (!(folder in FOLDERS_OTHERS_BUILD_ON)) return [];
	return [
		{
			regex: `^\\.\\./${FOLDERS_OTHERS_BUILD_ON[folder]}\\w+/`,
			message: `src/${folder}/ is a folder the others build on. It imports no page or card folder.`
		}
	];
}

function restrictedImports(files, ignores, patterns) {
	if (patterns.length === 0) return [];
	return [{ files, ignores, rules: { 'no-restricted-imports': ['error', { patterns }] } }];
}

function folderImportRules() {
	const rulesFor = (folder) =>
		FOLDER_IMPORT_RULES.filter((rule) => !rule.importers.includes(folder));
	const withoutImporters = (rules) => rules.map(({ regex, message }) => ({ regex, message }));
	const rootRules = FOLDER_IMPORT_RULES.filter((rule) => rule.regex !== '/hosts/');
	return [
		...restrictedImports(['src/*.ts'], [], withoutImporters([...rootRules, BROWSER_CODE_RULE])),
		...SRC_FOLDERS.flatMap((folder) => [
			...restrictedImports(
				[`src/${folder}/**`],
				[`src/${folder}/client/**`],
				withoutImporters([
					...rulesFor(folder),
					...(folder === 'web' ? [] : [BROWSER_CODE_RULE]),
					...buildsOnNothingElse(folder)
				])
			),
			...restrictedImports([`src/${folder}/client/**`], [], withoutImporters(rulesFor(folder)))
		])
	];
}

export default tseslint.config(
	{ ignores: ['dist/', 'site/', 'tmp/', 'node_modules/'] },
	eslint.configs.recommended,
	tseslint.configs.strictTypeChecked,
	{
		languageOptions: {
			parserOptions: {
				project: TYPESCRIPT_PROJECTS,
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.svelte']
			}
		}
	},
	svelte.configs.recommended,
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: tseslint.parser } },
		// svelte-check finds undefined names with TypeScript.
		rules: { 'no-undef': 'off' }
	},
	{
		rules: {
			'id-length': ['error', { min: 2, exceptions: ['i'] }],
			'@typescript-eslint/restrict-template-expressions': [
				'error',
				{
					allowAny: false,
					allowBoolean: false,
					allowNever: false,
					allowNullish: false,
					allowNumber: true,
					allowRegExp: false
				}
			],
			'@typescript-eslint/switch-exhaustiveness-check': 'error'
		}
	},
	{
		files: ['src/page/icons.ts'],
		// SVG attribute names such as x, y and d come from Lucide's shapes.
		rules: { 'id-length': ['error', { min: 2, exceptions: ['i'], properties: 'never' }] }
	},
	{
		files: ['**/*.svelte', ...FILES_THAT_MOUNT_A_COMPONENT],
		// ESLint sees an import from a .svelte file as `any`. svelte-check reads its real type.
		rules: {
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-return': 'off'
		}
	},
	{
		files: ['test/support/memoryFolder.ts'],
		// A stand-in for the browser's folder API, whose methods all return promises.
		rules: { '@typescript-eslint/require-await': 'off' }
	},
	{
		files: ['src/**', 'scripts/**'],
		rules: {
			complexity: ['error', 10],
			'max-depth': ['error', 3],
			'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
			'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
			'max-params': ['error', 5]
		}
	},
	...folderImportRules(),
	{ files: ['**/*.js'], extends: [tseslint.configs.disableTypeChecked] }
);
