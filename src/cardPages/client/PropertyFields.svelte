<script lang="ts">
	import type { EditableProperty, PropertyValues } from '../editableProperties.ts';

	let {
		properties,
		values = $bindable()
	}: { properties: EditableProperty[]; values: PropertyValues } = $props();
</script>

<div class="property-fields">
	{#each properties as { name, label, choices } (name)}
		<label class="field">
			{label}
			{#if choices}
				<select class="field-input property-input" bind:value={values[name]}>
					<option value="">None</option>
					{#each choices as choice (choice.value)}
						<option value={choice.value}>{choice.label}</option>
					{/each}
				</select>
			{:else}
				<input class="field-input property-input" type="date" bind:value={values[name]} />
			{/if}
		</label>
	{/each}
</div>
