<script lang="ts">
	import { OPEN_ANOTHER_PRODUCT } from '../layout.ts';
	import { PRODUCT_DIR } from '../../files/folderNames.ts';
	import { type ProductChoice, type ProductChoices, hasLookalikes } from '../productChoice.ts';
	import ModalDialog from './ModalDialog.svelte';

	let { onopen, onchoose }: { onopen: (index: number) => void; onchoose: () => void } = $props();

	let frame: ReturnType<typeof ModalDialog> | undefined = $state();
	let products: ProductChoice[] = $state([]);
	let canChoose = $state(false);
	let addProductCommand = $state('');

	export function open(choices: ProductChoices): void {
		products = choices.products;
		canChoose = choices.canChoose;
		addProductCommand = choices.addProductCommand ?? '';
		frame?.show();
	}

	function closeThen(act: () => void): void {
		frame?.close();
		act();
	}
</script>

<ModalDialog
	bind:this={frame}
	kind="products"
	label={OPEN_ANOTHER_PRODUCT}
	confirmDiscard={() => true}
	onclose={() => undefined}
>
	<h2 class="dialog-title">{OPEN_ANOTHER_PRODUCT}</h2>
	{#if products.length === 0}
		<p class="hint small-note">No other product was opened recently.</p>
	{:else}
		<ul class="product-list">
			{#each products as product, index (index)}
				<li>
					<button
						type="button"
						class="button product-choice"
						disabled={!product.found}
						onclick={() => {
							closeThen(() => {
								onopen(index);
							});
						}}
					>
						<strong>{product.name}</strong>
						{#if !product.found}
							<span class="missing">Folder not found: {product.detail}</span>
						{:else if product.detail}
							<span class="folder small-note">{product.detail}</span>
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
	{#if hasLookalikes(products)}
		<p class="hint small-note">
			Some products here look the same, because a browser hides where a folder is. To see a
			project's name, choose its project folder, not the <code>{PRODUCT_DIR}</code> folder inside it.
		</p>
	{/if}
	{#if addProductCommand}
		<p class="hint small-note">
			To add a product to this list, run <code>{addProductCommand}</code> in its folder.
		</p>
	{/if}
	<div class="dialog-actions">
		{#if canChoose}
			<button
				type="button"
				class="button"
				onclick={() => {
					closeThen(onchoose);
				}}
			>
				Choose a folder…
			</button>
		{/if}
		<button type="button" class="button" onclick={() => frame?.close()}>Cancel</button>
	</div>
</ModalDialog>
