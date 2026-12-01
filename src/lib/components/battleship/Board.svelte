<script lang="ts">
	import type { BattleshipBoard, Coordinate, Shot } from '@shurandaa/arcade-core';
	import { isValidShot } from '@shurandaa/arcade-core';
	import { boardCells, COLUMNS } from '#lib/battleship/cells.ts';
	import CellIcon from './CellIcon.svelte';

	interface Props {
		board: BattleshipBoard;
		caption: string;
		/** `target` is the opponent's waters you fire at; `own` is your fleet. */
		kind: 'own' | 'target';
		/** When true, each open cell is a submit button named `cell` with value "x,y". */
		interactive?: boolean;
		/** The cell being fired at while the request is in flight. */
		pending?: Coordinate | null;
	}

	let { board, caption, kind, interactive = false, pending = null }: Props = $props();

	let rows = $derived(boardCells(board));
	// The newest shot on this board gets a splash or blast animation for both players.
	let latest: Shot | undefined = $derived(board.shots.at(-1));
	let latestKey = $derived(latest ? `${latest.x},${latest.y},${board.shots.length}` : '');

	// Roving tabindex: the grid is one tab stop and the arrow keys move between cells.
	let focus = $state<Coordinate>({ x: 0, y: 0 });
	let grid: HTMLTableElement | undefined = $state();

	function moveFocus(event: KeyboardEvent) {
		const max = board.size - 1;
		const next = { ...focus };
		switch (event.key) {
			case 'ArrowLeft':
				next.x = Math.max(0, next.x - 1);
				break;
			case 'ArrowRight':
				next.x = Math.min(max, next.x + 1);
				break;
			case 'ArrowUp':
				next.y = Math.max(0, next.y - 1);
				break;
			case 'ArrowDown':
				next.y = Math.min(max, next.y + 1);
				break;
			case 'Home':
				next.x = 0;
				if (event.ctrlKey) next.y = 0;
				break;
			case 'End':
				next.x = max;
				if (event.ctrlKey) next.y = max;
				break;
			default:
				return;
		}
		event.preventDefault();
		focus = next;
		grid?.querySelector<HTMLButtonElement>(`[data-cell="${next.x},${next.y}"]`)?.focus();
	}

	function blockRepeat(event: MouseEvent, x: number, y: number) {
		// Cells already fired at stay focusable for arrow-key navigation, but can't be submitted.
		if (!isValidShot(board, x, y) || pending) event.preventDefault();
	}
</script>

<table
	class="board {kind}"
	class:interactive
	bind:this={grid}
	role={interactive ? 'grid' : undefined}
	onkeydown={interactive ? moveFocus : undefined}
>
	<caption>{caption}</caption>
	<thead>
		<tr>
			<td></td>
			{#each COLUMNS.slice(0, board.size) as letter (letter)}
				<th scope="col">{letter}</th>
			{/each}
		</tr>
	</thead>
	<tbody>
		{#each rows as row, y (y)}
			<tr>
				<th scope="row">{y + 1}</th>
				{#each row as cell (cell.name)}
					{@const isPending = pending?.x === cell.x && pending?.y === cell.y}
					{@const isLatest = latest?.x === cell.x && latest?.y === cell.y}
					<td class="cell {cell.state}" class:pending={isPending}>
						<div class="square">
							{#if interactive}
								{@const open = cell.state === 'empty'}
								<button
									type="submit"
									name="cell"
									value="{cell.x},{cell.y}"
									data-cell="{cell.x},{cell.y}"
									tabindex={focus.x === cell.x && focus.y === cell.y ? 0 : -1}
									aria-disabled={!open || pending ? 'true' : undefined}
									aria-label="{cell.name}, {isPending ? 'firing' : open ? 'fire here' : cell.label}"
									onfocus={() => (focus = { x: cell.x, y: cell.y })}
									onclick={(event) => blockRepeat(event, cell.x, cell.y)}
								>
									{#key isLatest ? latestKey : ''}
										<span class="mark" class:fresh={isLatest}
											><CellIcon state={isPending ? 'empty' : cell.state} /></span
										>
									{/key}
									{#if open && !isPending}<span class="crosshair" aria-hidden="true"></span>{/if}
								</button>
							{:else}
								{#key isLatest ? latestKey : ''}
									<span class="mark" class:fresh={isLatest}><CellIcon state={cell.state} /></span>
								{/key}
								<span class="visually-hidden">{cell.name}, {cell.label}</span>
							{/if}
						</div>
					</td>
				{/each}
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.board {
		width: 100%;
		max-width: 30rem;
		border-collapse: collapse;
		table-layout: fixed;
		font-size: var(--text-small);
	}

	caption {
		text-align: left;
		font-weight: 750;
		font-size: 1.125rem;
		margin-bottom: var(--space-1);
	}

	th {
		font-weight: 650;
		color: var(--muted);
		padding: 0;
		height: 1.5rem;
	}

	thead td,
	tbody th {
		width: 1.6rem;
	}

	.cell {
		padding: 0;
		background: var(--sea);
		border: 1px solid var(--sea-strong);
		color: var(--sea-ink);
	}

	.cell.ship {
		color: var(--ship);
	}

	.cell.hit {
		background: var(--danger-light);
		color: var(--hit);
	}

	.cell.sunk {
		background: var(--surface-strong);
		color: var(--sunk);
	}

	/* Table cells ignore aspect-ratio, so a div inside each one keeps it square. */
	.square {
		position: relative;
		aspect-ratio: 1;
	}

	.mark,
	button {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
	}

	button {
		width: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		cursor: crosshair;
	}

	button[aria-disabled='true'] {
		cursor: not-allowed;
	}

	button:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: -3px;
		z-index: 1;
	}

	/* The targeting reticle on the cell under the pointer or keyboard focus. */
	.crosshair {
		position: absolute;
		inset: 18%;
		border: 2px solid var(--accent);
		border-radius: 50%;
		opacity: 0;
	}

	.crosshair::before,
	.crosshair::after {
		content: '';
		position: absolute;
		background: var(--accent);
	}

	.crosshair::before {
		left: 50%;
		top: -20%;
		bottom: -20%;
		width: 2px;
		transform: translateX(-50%);
	}

	.crosshair::after {
		top: 50%;
		left: -20%;
		right: -20%;
		height: 2px;
		transform: translateY(-50%);
	}

	button:hover .crosshair,
	button:focus-visible .crosshair {
		opacity: 1;
	}

	button:hover:not([aria-disabled='true']),
	button:focus-visible:not([aria-disabled='true']) {
		background: var(--accent-light);
	}

	.pending {
		background: var(--highlight);
	}

	.pending .mark::after {
		content: '';
		width: 50%;
		height: 50%;
		border: 3px solid var(--ink);
		border-top-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	.fresh {
		animation: splash 0.7s ease-out;
	}

	.hit .fresh,
	.sunk .fresh {
		animation: blast 0.6s cubic-bezier(0.2, 1.6, 0.4, 1);
	}

	.square:has(.fresh)::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 3px solid currentColor;
		animation: ripple 0.9s ease-out forwards;
		pointer-events: none;
	}

	@keyframes splash {
		from {
			transform: scale(0.2);
			opacity: 0;
		}
		60% {
			transform: scale(1.25);
			opacity: 1;
		}
		to {
			transform: scale(1);
		}
	}

	@keyframes blast {
		from {
			transform: scale(2.2) rotate(-25deg);
			opacity: 0;
		}
		to {
			transform: scale(1) rotate(0);
			opacity: 1;
		}
	}

	@keyframes ripple {
		from {
			transform: scale(0.6);
			opacity: 1;
		}
		to {
			transform: scale(1.5);
			opacity: 0;
		}
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 400px) {
		th {
			font-size: 0.7rem;
		}

		thead td,
		tbody th {
			width: 1.1rem;
		}
	}
</style>
