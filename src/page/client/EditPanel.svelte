<script lang="ts" generics="Edit extends TextEdit">
	import type { Snippet } from 'svelte';
	import type { TextEdit } from '../textEdit.ts';
	import type { EditSession } from './editSession.svelte.ts';
	import TextEditor from './TextEditor.svelte';

	let {
		session,
		problemsOf,
		titleLabel = 'Title',
		placeholders = {},
		fields,
		oncancel
	}: {
		session: EditSession<Edit>;
		problemsOf: (edit: Pick<TextEdit, 'title' | 'sections'>) => string[];
		titleLabel?: string;
		placeholders?: Record<string, string>;
		fields?: Snippet;
		oncancel: () => void;
	} = $props();
</script>

<svelte:window
	onbeforeunload={(event) => {
		if (session.isChanged()) event.preventDefault();
	}}
/>

{#if session.draft}
	{#if session.changedOnDisk}
		<div class="edit-notice" role="alert">
			This {session.noun} changed on disk.
			<button type="button" class="button" onclick={() => void session.loadNewText()}>
				Load the new text
			</button>
			<button type="button" class="button" onclick={() => void session.keepMine()}>
				Keep mine
			</button>
		</div>
	{/if}
	{#if session.saveError}<p class="edit-notice" role="alert">{session.saveError}</p>{/if}
	<TextEditor
		bind:title={session.draft.title}
		bind:sections={session.draft.sections}
		{problemsOf}
		{titleLabel}
		{placeholders}
		{fields}
		onsave={() => void session.save()}
		{oncancel}
	/>
{/if}
