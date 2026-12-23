<script lang="ts">
	import Icon from '../../page/client/Icon.svelte';
	import type { CardView } from '../cardView.ts';

	let { view }: { view: CardView } = $props();
</script>

{#if view.readable}
	<header style="background: {view.colour}">
		<span class="type">{view.typeLabel}</span>
		<h1>{view.title}</h1>
		{#if view.status}<span class={view.status.className}>{view.status.name}</span>{/if}
	</header>
	<dl>
		{#each view.properties as property (property.name)}
			<dt>{property.name}</dt>
			<dd>
				{#if property.href}<a href={property.href}>{property.text}</a>{:else}{property.text}{/if}
			</dd>
		{/each}
		{#if view.improvements.length > 0}
			<dt class="needs"><Icon name="engineeringMap" size={12} /> Needs</dt>
			<dd class="improvements">
				{#each view.improvements as improvement (improvement.href)}
					<a href={improvement.href}>{improvement.text}</a>
				{/each}
			</dd>
		{/if}
	</dl>
	{#each view.sections as section, index (index)}
		<section>
			<h2>{section.name}</h2>
			{#if section.html}
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- safeMarkdown passes no raw HTML -->
				{@html section.html}
			{:else}
				<p class="empty">Nothing yet.</p>
			{/if}
		</section>
	{/each}
{:else}
	<h1>{view.id}</h1>
	<p class="empty">This card has no front matter that Vision to Product can read.</p>
{/if}
