import eslint from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{ ignores: ['dist/', 'site/', 'tmp/', 'node_modules/'] },
	eslint.configs.recommended,
	tseslint.configs.strict,
	svelte.configs.recommended,
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: tseslint.parser } },
		// svelte-check finds undefined names with TypeScript.
		rules: { 'no-undef': 'off' }
	},
	{ rules: { 'id-length': ['error', { min: 2, exceptions: ['i'] }] } },
	{
		files: ['src/page/icons.ts'],
		// SVG attribute names such as x, y and d come from Lucide's shapes.
		rules: { 'id-length': ['error', { min: 2, exceptions: ['i'], properties: 'never' }] }
	}
);
