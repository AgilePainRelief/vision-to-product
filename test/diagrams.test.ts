import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/files/fileStore.ts';
import { DIAGRAMS_DIR_NAME } from '../src/files/folderNames.ts';
import { readDiagrams } from '../src/diagrams/diagrams.ts';
import { renderDiagramsPage } from '../src/diagrams/renderDiagramsPage.ts';
import { inDiagrams } from './support/paths.ts';
import { ANY_VERSION } from './support/pageValues.ts';

function diagramsIn(entries: Record<string, string>) {
	const files = memoryFileStore(
		new Map(Object.entries(entries).map(([name, text]) => [inDiagrams(name), text]))
	);
	return readDiagrams(DIAGRAMS_DIR_NAME, files, (name) => `/image/${name}`);
}

function pageOf(entries: Record<string, string>): string {
	return renderDiagramsPage(diagramsIn(entries), DIAGRAMS_DIR_NAME, ANY_VERSION);
}

const LOOP = '```mermaid\nflowchart LR\n  a --> b\n```\n';

describe('readDiagrams', () => {
	it('reads Markdown, Mermaid, SVG and PNG files at any depth, and no other or hidden files', () => {
		const names = diagramsIn({
			'strategy.md': '',
			'tree.svg': '',
			'q1/loop.PNG': '',
			'cloud.mmd': '',
			'notes.txt': '',
			'.obsidian/hidden.md': ''
		}).map(({ name }) => name);
		expect(names).toEqual(['cloud.mmd', 'q1/loop.PNG', 'strategy.md', 'tree.svg']);
	});

	it('leaves the front matter out of the text', () => {
		expect(diagramsIn({ 'strategy.md': '---\ntags: plan\n---\n# Strategy\n' })).toEqual([
			{ kind: 'markdown', name: 'strategy.md', text: '# Strategy\n' }
		]);
	});

	it('keeps the front matter of a Mermaid file, because it holds the settings of Mermaid', () => {
		const text = '---\nconfig:\n  look: neo\n---\nflowchart LR\n  a --> b\n';
		expect(diagramsIn({ 'loop.mmd': text })).toEqual([{ kind: 'mermaid', name: 'loop.mmd', text }]);
	});

	it('finds none when there is no diagrams folder', () => {
		expect(readDiagrams(DIAGRAMS_DIR_NAME, memoryFileStore(new Map()), String)).toEqual([]);
	});
});

describe('renderDiagramsPage', () => {
	it('lists each file, and shows the first', () => {
		const html = pageOf({ 'a & b.md': 'One', 'tree.svg': '' });
		expect(html).toContain(
			'<a class="diagram-link" href="#diagram=a%20%26%20b.md" aria-current="true">a &amp; b.md</a>'
		);
		expect(html).toContain('<a class="diagram-link" href="#diagram=tree.svg">tree.svg</a>');
		expect(html).toContain(
			'<article class="diagram markdown" aria-label="a &amp; b.md"><p>One</p>'
		);
		expect(html).toContain('<article class="diagram markdown" aria-label="tree.svg" hidden>');
	});

	it('shows the text of a Markdown file, and gives the source of each Mermaid diagram to the script', () => {
		const html = pageOf({ 'loops.md': `# Loops\n\n${LOOP}\nAnd:\n\n${LOOP}` });
		expect(html).toContain('<h1>Loops</h1>');
		expect(
			html.match(/<pre class="mermaid-source">flowchart LR\n {2}a --&gt; b\n<\/pre>/g)
		).toHaveLength(2);
	});

	it('gives the whole of a Mermaid file to the script', () => {
		expect(pageOf({ 'loop.mmd': 'flowchart LR\n  a --> b\n' })).toContain(
			'<pre class="mermaid-source">flowchart LR\n  a --&gt; b\n</pre></article>'
		);
	});

	it('leaves other code blocks as code', () => {
		expect(pageOf({ 'code.md': '```js\nrun();\n```\n' })).toContain(
			'<pre tabindex="0"><code class="language-js">run();\n</code></pre>'
		);
	});

	it('shows an image file as an image', () => {
		expect(pageOf({ 'tree.svg': '' })).toContain('<img src="/image/tree.svg" alt="tree.svg"');
	});

	it('escapes HTML in the text and the Mermaid source', () => {
		const html = pageOf({ 'bad.md': '<b>x</b>\n\n```mermaid\n<script>alert(1)</script>\n```\n' });
		expect(html).not.toContain('<b>x</b>');
		expect(html).not.toContain('<script>alert(1)</script>');
	});

	it('says where to put diagrams when there are none', () => {
		const html = pageOf({});
		expect(html).toContain(`Put them in <code>${DIAGRAMS_DIR_NAME}</code>`);
		expect(html).not.toContain('class="diagram-list"');
	});
});
