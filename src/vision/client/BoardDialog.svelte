<script lang="ts">
	import { BOARD_PATH, EDIT_BOARD_PATH } from '../../map/routes.ts';
	import { clickedOutside } from '../../page/client/dialogs.ts';
	import EditPanel from '../../page/client/EditPanel.svelte';
	import Icon from '../../page/client/Icon.svelte';
	import { EditSession } from '../../page/client/editSession.svelte.ts';
	import { type TextEdit, sectionProblems } from '../../page/textEdit.ts';
	import type { BoardForEditing } from '../board.ts';

	let { onsaved }: { onsaved: () => Promise<void> } = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let prompts: Record<string, string> = $state({});

	async function freshEdit(): Promise<TextEdit | null> {
		const response = await fetch(BOARD_PATH);
		if (!response.ok) return null;
		const board = (await response.json()) as BoardForEditing;
		prompts = board.prompts;
		return { before: board.fileText, title: board.title, sections: board.sections };
	}

	const session = new EditSession<TextEdit>({
		noun: 'board',
		savePath: EDIT_BOARD_PATH,
		freshEdit,
		onsaved: async () => {
			dialog?.close();
			await onsaved();
		}
	});

	export async function open(): Promise<void> {
		const edit = await freshEdit();
		if (!edit) return alert('There is no vision board.');
		session.start(edit);
		dialog?.showModal();
	}

	export async function refresh(): Promise<void> {
		if (dialog?.open) await session.checkFile();
	}

	function close(): void {
		if (session.confirmDiscard()) dialog?.close();
	}
</script>

<dialog
	class="modal board-dialog"
	aria-label="Vision board"
	bind:this={dialog}
	oncancel={(event) => {
		if (!session.confirmDiscard()) event.preventDefault();
	}}
	onclose={() => session.stop()}
	onclick={(event) => {
		if (dialog && clickedOutside(dialog, event)) close();
	}}
>
	<div class="dialog-buttons">
		<button type="button" class="close" aria-label="Close" onclick={close}>
			<Icon name="close" size={20} />
		</button>
	</div>
	<EditPanel
		{session}
		problemsOf={({ sections }) => sectionProblems(sections)}
		titleLabel="Product name"
		placeholders={prompts}
		oncancel={close}
	/>
</dialog>
