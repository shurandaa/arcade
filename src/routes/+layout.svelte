<script lang="ts">
	import '../app.css';
	import { asset } from '$app/paths';
	import { navigating } from '$app/state';
	import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
	import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={asset('mark.svg')} />
	<meta
		name="description"
		content="A small personal arcade with 2048, a hand-crafted mini crossword, and room for more games."
	/>
</svelte:head>

<SiteHeader user={data.user} />
<!-- Shown while SvelteKit loads the next page's data from the server. -->
<div class="loading-bar" class:active={navigating.to !== null} aria-hidden="true"></div>
<p class="visually-hidden" role="status">{navigating.to ? 'Loading…' : ''}</p>
<main id="main" tabindex="-1">
	{@render children()}
</main>
<SiteFooter />

<style>
	.loading-bar {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 10;
		height: 4px;
		width: 0;
		background: var(--accent);
		opacity: 0;
	}

	.loading-bar.active {
		opacity: 1;
		animation: load 2s ease-out forwards;
	}

	@keyframes load {
		from {
			width: 10%;
		}
		to {
			width: 85%;
		}
	}
</style>
