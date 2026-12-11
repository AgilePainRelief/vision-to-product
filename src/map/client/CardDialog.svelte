<script lang="ts">
	import { onMount } from 'svelte';
	import { clickedOutside } from '../../page/client/dialogs.ts';
	import { EDIT_ICON_ATTRIBUTES, EDIT_ICON_PATH } from '../../page/editIcon.ts';
	import EditPanel from '../../page/client/EditPanel.svelte';
	import { EditSession } from '../../page/client/editSession.svelte.ts';
	import { type CardEdit, editProblems } from '../cardEdit.ts';
	import type { CardView, ReadableCardView } from '../cardView.ts';
	import { CARD_PATH, EDIT_CARD_PATH } from '../routes.ts';
	import CardContent from './CardContent.svelte';

	let { onsaved }: { onsaved: () => Promise<void> } = $props();

	const CARD_HASH = /^#card=(.+)$/;
	const canEdit = document.body.dataset.readOnly === undefined;

	let dialog: HTMLDialogElement | undefined = $state();
	let view: CardView | null = $state(null);
	let problem = $state('');

	function hashId(): string | null {
		const encodedId = CARD_HASH.exec(location.hash)?.[1];
		return encodedId ? decodeURIComponent(encodedId) : null;
	}

	async function fetchView(id: string): Promise<{ view: CardView } | { problem: string }> {
		const response = await fetch(`${CARD_PATH}${encodeURIComponent(id)}`);
		if (!response.ok) return { problem: await response.text() };
		return { view: (await response.json()) as CardView };
	}

	function editOf({ id, fileText, title, sections }: ReadableCardView): CardEdit {
		return {
			card: id,
			before: fileText,
			title,
			sections: sections.map(({ name, text }) => ({ name, text }))
		};
	}

	async function freshEdit({ card }: CardEdit): Promise<CardEdit | null> {
		const fetched = await fetchView(card);
		return 'view' in fetched && fetched.view.readable ? editOf(fetched.view) : null;
	}

	const session = new EditSession<CardEdit>({
		noun: 'card',
		savePath: EDIT_CARD_PATH,
		freshEdit,
		onsaved: () => onsaved()
	});

	async function showCardInHash(): Promise<void> {
		const id = hashId();
		if (!dialog) return;
		if (!id) return dialog.close();
		const fetched = await fetchView(id);
		view = 'view' in fetched ? fetched.view : null;
		problem = 'problem' in fetched ? fetched.problem : '';
		if (!dialog.open) dialog.showModal();
	}

	export async function refresh(): Promise<void> {
		if (!dialog?.open) return;
		if (session.draft) return session.checkFile();
		await showCardInHash();
	}

	function followHash(): void {
		const editing = session.draft;
		if (editing && hashId() !== editing.card) {
			if (!session.confirmDiscard()) {
				history.replaceState(null, '', `#card=${encodeURIComponent(editing.card)}`);
				return;
			}
			session.stop();
		}
		void showCardInHash();
	}

	function close(): void {
		if (session.confirmDiscard()) dialog?.close();
	}

	function forgetCard(): void {
		session.stop();
		history.replaceState(null, '', location.pathname + location.search);
	}

	onMount(() => void showCardInHash());
</script>

<svelte:window onhashchange={followHash} />

<dialog
	class="modal card"
	aria-label="Card"
	bind:this={dialog}
	oncancel={(event) => {
		if (!session.confirmDiscard()) event.preventDefault();
	}}
	onclose={forgetCard}
	onclick={(event) => {
		if (dialog && clickedOutside(dialog, event)) close();
	}}
>
	<div class="dialog-buttons">
		{#if canEdit && view?.readable && !session.draft}
			<button
				type="button"
				class="edit"
				onclick={() => view?.readable && session.start(editOf(view))}
			>
				<svg {...EDIT_ICON_ATTRIBUTES}><path d={EDIT_ICON_PATH} /></svg>
				Edit
			</button>
		{/if}
		<button type="button" class="close" aria-label="Close" onclick={close}>×</button>
	</div>
	<div class="card-content">
		{#if session.draft}
			<EditPanel
				{session}
				problemsOf={editProblems}
				oncancel={() => {
					if (session.confirmDiscard()) session.stop();
				}}
			/>
		{:else if view}
			<CardContent {view} />
		{:else}
			{problem}
		{/if}
	</div>
</dialog>
