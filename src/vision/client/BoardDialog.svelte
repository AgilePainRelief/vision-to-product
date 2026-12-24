<script lang="ts">
	import { BOARD_PATH, EDIT_BOARD_PATH } from '../../page/routes.ts';
	import EditPanel from '../../page/client/EditPanel.svelte';
	import ModalDialog from '../../page/client/ModalDialog.svelte';
	import { EditSession } from '../../page/client/editSession.svelte.ts';
	import { type TextEdit, sectionProblems } from '../../page/textEdit.ts';
	import type { BoardForEditing } from '../board.ts';

	let { onsaved }: { onsaved: () => Promise<void> } = $props();

	let frame: ReturnType<typeof ModalDialog> | undefined = $state();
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
			frame?.close();
			await onsaved();
		}
	});

	export async function open(): Promise<void> {
		const edit = await freshEdit();
		if (!edit) {
			alert('There is no vision board.');
			return;
		}
		session.start(edit);
		frame?.show();
	}

	export async function refresh(): Promise<void> {
		if (frame?.isOpen()) await session.checkFile();
	}
</script>

<ModalDialog
	bind:this={frame}
	kind="board-dialog"
	label="Vision board"
	confirmDiscard={() => session.confirmDiscard()}
	onclose={() => {
		session.stop();
	}}
>
	<EditPanel
		{session}
		problemsOf={({ sections }) => sectionProblems(sections)}
		titleLabel="Product name"
		placeholders={prompts}
		oncancel={() => frame?.requestClose()}
	/>
</ModalDialog>
