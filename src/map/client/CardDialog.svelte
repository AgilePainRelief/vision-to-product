<script lang="ts">
	import { onMount } from 'svelte';
	import type { Section } from '../../backlog/cards.ts';
	import type { CardView } from '../cardView.ts';
	import { CONFLICT } from '../changeRefused.ts';
	import { CARD_PATH, EDIT_PATH } from '../routes.ts';
	import CardContent from './CardContent.svelte';
	import CardEditor from './CardEditor.svelte';

	let { onsaved }: { onsaved: () => Promise<void> } = $props();

	interface Draft {
		id: string;
		before: string;
		title: string;
		sections: Section[];
	}

	const CARD_HASH = /^#card=(.+)$/;
	const canEdit = document.body.dataset.readOnly === undefined;

	let dialog: HTMLDialogElement | undefined = $state();
	let view: CardView | null = $state(null);
	let problem = $state('');
	let draft: Draft | null = $state(null);
	let openedText = '';
	let changedOnDisk = $state(false);
	let saveError = $state('');

	function hashId(): string | null {
		const encodedId = CARD_HASH.exec(location.hash)?.[1];
		return encodedId ? decodeURIComponent(encodedId) : null;
	}

	function textOf({ title, sections }: Draft): string {
		return JSON.stringify({ title, sections });
	}

	function confirmDiscard(): boolean {
		const isChanged = draft !== null && textOf(draft) !== openedText;
		return !isChanged || confirm('Discard your changes to this card?');
	}

	async function fetchView(id: string): Promise<{ view: CardView } | { problem: string }> {
		const response = await fetch(`${CARD_PATH}${encodeURIComponent(id)}`);
		if (!response.ok) return { problem: await response.text() };
		return { view: (await response.json()) as CardView };
	}

	async function showCardInHash(): Promise<void> {
		const id = hashId();
		if (!dialog) return;
		if (!id) return dialog.close();
		const fetched = await fetchView(id);
		view = 'view' in fetched ? fetched.view : null;
		problem = 'problem' in fetched ? fetched.problem : '';
		if (!dialog.open) dialog.showModal();
	}

	async function fileTextNow(id: string): Promise<string | null> {
		const fetched = await fetchView(id);
		return 'view' in fetched && fetched.view.readable ? fetched.view.fileText : null;
	}

	export async function refresh(): Promise<void> {
		if (!dialog?.open) return;
		const editing = draft;
		if (!editing) return showCardInHash();
		const fileText = await fileTextNow(editing.id);
		if (draft === editing && fileText !== editing.before) changedOnDisk = true;
	}

	function followHash(): void {
		if (draft && hashId() !== draft.id) {
			if (!confirmDiscard()) {
				history.replaceState(null, '', `#card=${encodeURIComponent(draft.id)}`);
				return;
			}
			draft = null;
		}
		void showCardInHash();
	}

	function startEdit(): void {
		if (!view?.readable) return;
		const { id, fileText, title, sections } = view;
		draft = {
			id,
			before: fileText,
			title,
			sections: sections.map(({ name, text }) => ({ name, text }))
		};
		openedText = textOf(draft);
		changedOnDisk = false;
		saveError = '';
	}

	async function save(): Promise<void> {
		if (!draft) return;
		const { id, before, title, sections } = draft;
		const response = await fetch(EDIT_PATH, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ card: id, before, title, sections })
		});
		if (response.status === CONFLICT) {
			changedOnDisk = true;
			return;
		}
		if (!response.ok) {
			saveError = await response.text();
			return;
		}
		draft = null;
		await onsaved();
	}

	function cancelEdit(): void {
		if (confirmDiscard()) draft = null;
	}

	function loadNewText(): void {
		draft = null;
		void showCardInHash();
	}

	async function keepMine(): Promise<void> {
		if (!draft) return;
		const fileText = await fileTextNow(draft.id);
		if (fileText === null) {
			saveError = `The card "${draft.id}" is gone.`;
			return;
		}
		draft.before = fileText;
		changedOnDisk = false;
	}

	function close(): void {
		if (confirmDiscard()) dialog?.close();
	}

	function closeOnBackdrop(event: MouseEvent): void {
		if (!dialog || event.target !== dialog) return;
		const box = dialog.getBoundingClientRect();
		const isOutside =
			event.clientX < box.left ||
			event.clientX > box.right ||
			event.clientY < box.top ||
			event.clientY > box.bottom;
		if (isOutside) close();
	}

	function forgetCard(): void {
		draft = null;
		history.replaceState(null, '', location.pathname + location.search);
	}

	onMount(() => void showCardInHash());
</script>

<svelte:window
	onhashchange={followHash}
	onbeforeunload={(event) => {
		if (draft && textOf(draft) !== openedText) event.preventDefault();
	}}
/>

<dialog
	class="card"
	aria-label="Card"
	bind:this={dialog}
	oncancel={(event) => {
		if (!confirmDiscard()) event.preventDefault();
	}}
	onclose={forgetCard}
	onclick={closeOnBackdrop}
>
	<div class="dialog-buttons">
		{#if canEdit && view?.readable && !draft}
			<button type="button" class="edit" onclick={startEdit}>Edit</button>
		{/if}
		<button type="button" class="close" aria-label="Close" onclick={close}>×</button>
	</div>
	<div class="card-content">
		{#if draft}
			{#if changedOnDisk}
				<div class="edit-notice" role="alert">
					This card changed on disk.
					<button type="button" onclick={loadNewText}>Load the new text</button>
					<button type="button" onclick={() => void keepMine()}>Keep mine</button>
				</div>
			{/if}
			{#if saveError}<p class="edit-notice" role="alert">{saveError}</p>{/if}
			<CardEditor
				bind:title={draft.title}
				bind:sections={draft.sections}
				onsave={() => void save()}
				oncancel={cancelEdit}
			/>
		{:else if view}
			<CardContent {view} />
		{:else}
			{problem}
		{/if}
	</div>
</dialog>
