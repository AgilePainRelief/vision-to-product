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
	'src/web/app.ts'
];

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
	{ files: ['**/*.js'], extends: [tseslint.configs.disableTypeChecked] }
);
