import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{ ignores: ['dist/', 'site/', 'tmp/', 'node_modules/'] },
	eslint.configs.recommended,
	tseslint.configs.strict,
	{ rules: { 'id-length': ['error', { min: 2, exceptions: ['i'] }] } }
);
