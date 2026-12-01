<script lang="ts">
	import CellIcon from './CellIcon.svelte';

	const items = [
		{ state: 'ship', label: 'Your ship' },
		{ state: 'miss', label: 'Miss' },
		{ state: 'hit', label: 'Hit' },
		{ state: 'sunk', label: 'Sunk' }
	] as const;
</script>

<ul class="legend" aria-label="Legend">
	{#each items as item (item.state)}
		<li>
			<span class="swatch {item.state}"><CellIcon state={item.state} /></span>
			{item.label}
		</li>
	{/each}
</ul>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		list-style: none;
		padding: 0;
		margin: 0 0 var(--space-3);
		font-size: var(--text-small);
	}

	li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.swatch {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		background: var(--sea);
		border: 1px solid var(--sea-strong);
	}

	.ship {
		color: var(--ship);
	}

	.miss {
		color: var(--sea-ink);
	}

	.hit {
		color: var(--hit);
	}

	.sunk {
		color: var(--sunk);
	}
</style>
