<script lang="ts">
	import type { BattleshipBoard } from '@shurandaa/arcade-core';
	import { fleetStatus } from '#lib/battleship/cells.ts';

	interface Props {
		board: BattleshipBoard;
		label: string;
	}

	let { board, label }: Props = $props();
	let fleet = $derived(fleetStatus(board));
	let afloat = $derived(fleet.filter((s) => !s.sunk).length);
</script>

<div class="fleet">
	<p class="summary">{label}: <strong>{afloat} of {fleet.length} afloat</strong></p>
	<ul>
		{#each fleet as ship (ship.type)}
			<li class:sunk={ship.sunk}>
				<span class="pips" aria-hidden="true">
					{#each { length: ship.length }, i (i)}<span></span>{/each}
				</span>
				<span>{ship.name} ({ship.length})</span>
				<span class="state">{ship.sunk ? 'Sunk' : 'Afloat'}</span>
			</li>
		{/each}
	</ul>
</div>

<style>
	.summary {
		margin: 0 0 0.25rem;
		font-size: var(--text-small);
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.15rem;
		font-size: var(--text-small);
	}

	li {
		display: grid;
		grid-template-columns: 5.5rem 1fr auto;
		align-items: center;
		gap: var(--space-1);
	}

	.pips {
		display: flex;
		gap: 2px;
	}

	.pips span {
		width: 0.9rem;
		height: 0.6rem;
		background: var(--ship);
		border-radius: 2px;
	}

	.sunk {
		color: var(--muted);
	}

	.sunk > span:nth-child(2) {
		text-decoration: line-through;
	}

	.sunk .pips span {
		background: transparent;
		border: 1.5px solid var(--sunk);
	}

	.state {
		font-weight: 650;
	}

	.sunk .state {
		color: var(--hit);
	}
</style>
