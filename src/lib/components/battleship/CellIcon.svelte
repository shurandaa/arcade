<script lang="ts">
	import type { CellState } from '#lib/battleship/cells.ts';

	interface Props {
		state: CellState;
	}

	let { state }: Props = $props();
</script>

<!-- Each state has its own shape, so they can be told apart without color:
     miss = hollow ring, hit = X, sunk = X knocked out of a solid disc, ship = solid block. -->
{#if state === 'miss'}
	<svg viewBox="0 0 24 24" aria-hidden="true" class="icon miss">
		<circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.5" />
	</svg>
{:else if state === 'hit'}
	<svg viewBox="0 0 24 24" aria-hidden="true" class="icon hit">
		<path
			d="M5 5 19 19M19 5 5 19"
			stroke="currentColor"
			stroke-width="3.5"
			stroke-linecap="round"
		/>
	</svg>
{:else if state === 'sunk'}
	<svg viewBox="0 0 24 24" aria-hidden="true" class="icon sunk">
		<circle cx="12" cy="12" r="10" fill="currentColor" />
		<path d="M8 8 16 16M16 8 8 16" stroke="var(--paper)" stroke-width="3" stroke-linecap="round" />
	</svg>
{:else if state === 'ship'}
	<svg viewBox="0 0 24 24" aria-hidden="true" class="icon ship">
		<rect x="2" y="4" width="20" height="16" rx="4" fill="currentColor" />
	</svg>
{/if}

<style>
	.icon {
		display: block;
		width: 70%;
		height: 70%;
	}

	.ship {
		width: 88%;
		height: 88%;
	}
</style>
