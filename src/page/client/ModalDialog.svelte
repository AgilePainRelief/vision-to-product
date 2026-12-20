<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	let {
		kind,
		label,
		confirmDiscard,
		onclose,
		buttons,
		children
	}: {
		kind: string;
		label: string;
		confirmDiscard: () => boolean;
		onclose: () => void;
		buttons?: Snippet;
		children: Snippet;
	} = $props();

	let dialog: HTMLDialogElement | undefined = $state();

	export function isOpen(): boolean {
		return dialog?.open ?? false;
	}

	export function show(): void {
		if (dialog && !dialog.open) dialog.showModal();
	}

	export function close(): void {
		dialog?.close();
	}

	export function requestClose(): void {
		if (confirmDiscard()) close();
	}

	function clickedOutside(event: MouseEvent): boolean {
		if (!dialog || event.target !== dialog) return false;
		const box = dialog.getBoundingClientRect();
		return (
			event.clientX < box.left ||
			event.clientX > box.right ||
			event.clientY < box.top ||
			event.clientY > box.bottom
		);
	}
</script>

<dialog
	class="modal {kind}"
	aria-label={label}
	bind:this={dialog}
	oncancel={(event) => {
		if (!confirmDiscard()) event.preventDefault();
	}}
	{onclose}
	onclick={(event) => {
		if (clickedOutside(event)) requestClose();
	}}
>
	<div class="dialog-buttons">
		{@render buttons?.()}
		<button type="button" class="close" aria-label="Close" onclick={requestClose}>
			<Icon name="close" size={20} />
		</button>
	</div>
	{@render children()}
</dialog>
