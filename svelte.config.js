// Styles go inside each browser script: the map server serves every script as one file.
export default {
	compilerOptions: { css: 'injected' },
	vitePlugin: { emitCss: false }
};
