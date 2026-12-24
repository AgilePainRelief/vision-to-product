<script lang="ts">
	import { type Snippet, onMount } from 'svelte';
	import type { Section } from '../../markdown/sections.ts';
	import type { TextEdit } from '../textEdit.ts';

	let {
		title = $bindable(),
		sections = $bindable(),
		problemsOf,
		titleLabel = 'Title',
		placeholders = {},
		fields,
		onsave,
		oncancel
	}: {
		title: string;
		sections: Section[];
		problemsOf: (edit: Pick<TextEdit, 'title' | 'sections'>) => string[];
		titleLabel?: string;
		placeholders?: Record<string, string>;
		fields?: Snippet;
		onsave: () => void;
		oncancel: () => void;
	} = $props();

	let titleInput: HTMLInputElement | undefined = $state();
	const problems = $derived(problemsOf({ title, sections }));

	onMount(() => titleInput?.focus());
</script>

<form
	class="text-editor"
	onsubmit={(event) => {
		event.preventDefault();
		onsave();
	}}
>
	<label>{titleLabel} <input bind:this={titleInput} bind:value={title} /></label>
	{@render fields?.()}
	{#each sections as section, index (index)}
		<label>
			{section.name}
			<textarea rows="4" placeholder={placeholders[section.name]} bind:value={section.text}
			></textarea>
		</label>
	{/each}
	<div class="actions">
		<div class="problem-status" role="status">
			{#if problems.length > 0}
				<ul class="problems">
					{#each problems as problem (problem)}<li>{problem}</li>{/each}
				</ul>
			{/if}
		</div>
		<button type="button" onclick={oncancel}>Cancel</button>
		<button type="submit" class="save" disabled={problems.length > 0}>Save</button>
	</div>
</form>
