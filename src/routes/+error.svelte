<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import PageIntro from '#lib/components/layout/PageIntro.svelte';

	const titles: Record<number, string> = {
		401: 'Log in to continue.',
		403: 'Not your game.',
		404: 'Nothing here.',
		503: 'Server is waking up.'
	};
</script>

<svelte:head>
	<title>Error {page.status} | The Arcade</title>
</svelte:head>

<PageIntro eyebrow="Error {page.status}" title={titles[page.status] ?? 'Something went wrong.'}>
	{page.error?.message}
</PageIntro>

<p class="actions">
	{#if page.status === 401}
		<a class="button" href="{resolve('/login')}?next={encodeURIComponent(page.url.pathname)}"
			>Log in</a
		>
	{:else if page.status === 503}
		<button class="button" type="button" onclick={() => location.reload()}>Try again</button>
	{/if}
	<a class="button secondary" href={resolve('/games/battleship')}>Back to Battleship</a>
</p>

<style>
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}
</style>
