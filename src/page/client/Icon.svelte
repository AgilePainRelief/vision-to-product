<script lang="ts">
	import { ICONS, ICON_ATTRIBUTES, type IconName } from '../icons.ts';

	let { name, size = 16 }: { name: IconName; size?: number } = $props();
</script>

<svg {...ICON_ATTRIBUTES} width={size} height={size}>
	{#each ICONS[name].shapes as [tag, attributes], index (index)}
		<svelte:element this={tag} xmlns="http://www.w3.org/2000/svg" {...attributes} />
	{/each}
</svg>
