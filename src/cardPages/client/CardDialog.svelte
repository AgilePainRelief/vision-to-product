<script lang="ts">
	import { onMount, tick } from 'svelte';
	import Icon from '../../page/client/Icon.svelte';
	import EditPanel from '../../page/client/EditPanel.svelte';
	import ModalDialog from '../../page/client/ModalDialog.svelte';
	import { EditSession } from '../../page/client/editSession.svelte.ts';
	import { type CardEdit, editProblems, valuesOf } from '../cardEdit.ts';
	import type { CardView, ReadableCardView } from '../cardView.ts';
	import { CARD_PATH, EDIT_CARD_PATH } from '../../page/routes.ts';
	import CardContent from './CardContent.svelte';
	import PropertyFields from './PropertyFields.svelte';

	let { onsaved }: { onsaved: () => Promise<void> } = $props();

	const CARD_HASH = /^#card=(.+)$/;
	const canEdit = document.body.dataset.readOnly === undefined;

	let frame: ReturnType<typeof ModalDialog> | undefined = $state();
	let view: CardView | null = $state(null);
	let problem = $state('');
	let editButton: HTMLButtonElement | undefined = $state();
	let wasEditing = false;

	function hashId(): string | null {
		const encodedId = CARD_HASH.exec(location.hash)?.[1];
		return encodedId ? decodeURIComponent(encodedId) : null;
	}

	async function fetchView(id: string): Promise<{ view: CardView } | { problem: string }> {
		const response = await fetch(`${CARD_PATH}${encodeURIComponent(id)}`);
		if (!response.ok) return { problem: await response.text() };
		return { view: (await response.json()) as CardView };
	}

	function editOf({ id, fileText, title, editable, sections }: ReadableCardView): CardEdit {
		return {
			card: id,
			before: fileText,
			title,
			properties: valuesOf(editable),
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

	$effect(() => {
		const isEditing = session.draft !== null;
		if (wasEditing && !isEditing) void tick().then(() => editButton?.focus());
		wasEditing = isEditing;
	});

	async function showCardInHash(): Promise<void> {
		const id = hashId();
		if (!frame) return;
		if (!id) return frame.close();
		const fetched = await fetchView(id);
		view = 'view' in fetched ? fetched.view : null;
		problem = 'problem' in fetched ? fetched.problem : '';
		frame.show();
	}

	export async function refresh(): Promise<void> {
		if (!frame?.isOpen()) return;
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

	function forgetCard(): void {
		session.stop();
		history.replaceState(null, '', location.pathname + location.search);
	}

	onMount(() => void showCardInHash());
</script>

<svelte:window onhashchange={followHash} />

<ModalDialog
	bind:this={frame}
	kind="card"
	label="Card"
	confirmDiscard={() => session.confirmDiscard()}
	onclose={forgetCard}
>
	{#snippet buttons()}
		{#if canEdit && view?.readable && !session.draft}
			<button
				bind:this={editButton}
				type="button"
				class="button edit"
				onclick={() => {
					if (view?.readable) session.start(editOf(view));
				}}
			>
				<Icon name="edit" size={14} />
				Edit
			</button>
		{/if}
	{/snippet}
	<div class="card-content">
		{#if session.draft}
			<EditPanel
				{session}
				problemsOf={editProblems}
				oncancel={() => {
					if (session.confirmDiscard()) session.stop();
				}}
			>
				{#snippet fields()}
					{#if session.draft && view?.readable}
						<PropertyFields properties={view.editable} bind:values={session.draft.properties} />
					{/if}
				{/snippet}
			</EditPanel>
		{:else if view}
			<CardContent {view} />
		{:else}
			{problem}
		{/if}
	</div>
</ModalDialog>
