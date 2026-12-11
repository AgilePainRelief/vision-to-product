<script lang="ts">
	import { onMount } from 'svelte';
	import type { Section } from '../../backlog/cards.ts';
	import { editProblems } from '../cardEdit.ts';

	let {
		title = $bindable(),
		sections = $bindable(),
		onsave,
		oncancel
	}: {
		title: string;
		sections: Section[];
		onsave: () => void;
		oncancel: () => void;
	} = $props();

	let titleInput: HTMLInputElement | undefined = $state();
	const problems = $derived(editProblems({ title, sections }));

	onMount(() => titleInput?.focus());
</script>

<form
	class="card-editor"
	onsubmit={(event) => {
		event.preventDefault();
		onsave();
	}}
>
	<label>Title <input bind:this={titleInput} bind:value={title} /></label>
	{#each sections as section, index (index)}
		<label>{section.name} <textarea rows="4" bind:value={section.text}></textarea></label>
	{/each}
	{#if problems.length > 0}
		<ul class="problems">
			{#each problems as problem (problem)}<li>{problem}</li>{/each}
		</ul>
	{/if}
	<div class="actions">
		<button type="submit" class="save" disabled={problems.length > 0}>Save</button>
		<button type="button" onclick={oncancel}>Cancel</button>
	</div>
</form>
