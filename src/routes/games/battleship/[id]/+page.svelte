<script lang="ts">
	import type { Coordinate } from '@shurandaa/arcade-core';
	import { isGameComplete } from '@shurandaa/arcade-core';
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { cellName, SHIP_NAMES } from '#lib/battleship/cells.ts';
	import { statusText } from '#lib/battleship/status.ts';
	import type { LastShot, Seat } from '#lib/battleship/types.ts';
	import FormAlert from '#lib/components/auth/FormAlert.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import Board from '#lib/components/battleship/Board.svelte';
	import FleetStatus from '#lib/components/battleship/FleetStatus.svelte';
	import Legend from '#lib/components/battleship/Legend.svelte';
	import type { PageProps } from './$types';

	/** How often to ask the server whether the game changed while you wait. */
	const POLL_MS = 10_000;

	let { data, form }: PageProps = $props();

	let game = $derived(data.game);
	let me = $derived(game.you === null ? null : game.players[game.you]);
	let them = $derived(game.you === null ? null : game.players[(1 - game.you) as Seat]);
	let yourTurn = $derived(game.status === 'active' && game.turn === game.you);
	let isCreator = $derived(game.you === 0);
	// Both checks use arcade-core on the boards we received; the server already decided, this just agrees with it.
	let youLost = $derived(me?.board ? isGameComplete(me.board) : false);
	let youWon = $derived(them?.board ? isGameComplete(them.board) : false);

	let pending = $state<Coordinate | null>(null);
	let busy = $state<'join' | 'ai' | null>(null);
	let checking = $state(false);

	function describe(shot: LastShot | null | undefined, who: string): string {
		if (!shot) return '';
		const where = cellName(shot.x, shot.y);
		const sunk = shot.sunk
			? ` and sank ${who === 'You' ? 'their' : 'your'} ${SHIP_NAMES[shot.sunk as keyof typeof SHIP_NAMES].toLowerCase()}`
			: '';
		return `${who} fired at ${where}: ${shot.result}${sunk}.`;
	}

	let announcement = $derived.by(() => {
		const last = game.lastShot;
		// Right after your shot in an AI game, describe both shots. Once polling brings newer moves, `form` is stale.
		if (form && 'shot' in form && form.shot && form.aiShot && last) {
			const reply = form.aiShot;
			if (reply.x === last.x && reply.y === last.y && reply.by === last.by) {
				return `${describe(form.shot, 'You')} ${describe(reply, 'The AI')}`;
			}
		}
		if (!last || game.you === null) return '';
		return describe(last, last.by === game.you ? 'You' : (them?.displayName ?? 'Opponent'));
	});

	let headline = $derived.by(() => {
		if (game.status === 'finished') {
			if (game.you === null) return `${game.players[game.winner ?? 0].displayName} won.`;
			return youWon || game.winner === game.you
				? 'Victory! You sank the whole fleet.'
				: 'Defeat. Your fleet is gone.';
		}
		if (game.status === 'waiting')
			return isCreator ? 'Waiting for an opponent.' : 'This game needs a second player.';
		if (game.you === null) return statusText(game);
		return yourTurn
			? 'Your turn. Fire at the enemy waters.'
			: `Waiting for ${them?.displayName} to fire.`;
	});

	/**
	 * Polling: ask the SvelteKit server for the game's `updatedAt` only. If it
	 * changed (the opponent fired or joined), rerun this page's load to get the
	 * new boards. The page itself never reloads.
	 */
	async function checkForUpdates() {
		if (checking || pending || busy) return;
		checking = true;
		try {
			const res = await fetch(`/games/battleship/${game.id}/updates`, { cache: 'no-store' });
			if (res.ok) {
				const { updatedAt } = (await res.json()) as { updatedAt: string };
				if (updatedAt !== game.updatedAt) await invalidate('battleship:game');
			}
		} catch {
			// Offline or the server is waking up: try again on the next tick.
		} finally {
			checking = false;
		}
	}

	// While it's not your move, check every few seconds, and right away when you come back to the tab.
	$effect(() => {
		if (game.status === 'finished' || yourTurn) return;
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible') void checkForUpdates();
		}, POLL_MS);
		const onVisible = () => document.visibilityState === 'visible' && void checkForUpdates();
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', onVisible);
		};
	});
</script>

<svelte:head>
	<title>{statusText(game)} | Battleship | The Arcade</title>
</svelte:head>

<p class="back"><a href={resolve('/games/battleship')}>← All Battleship games</a></p>

<header class="room">
	<p class="eyebrow">Battleship{game.vsAi ? ' · vs AI' : ''}</p>
	<ul class="players" aria-label="Players">
		{#each game.players as player (player.seat)}
			{@const toFire = game.status === 'active' && game.turn === player.seat}
			<li class:to-fire={toFire}>
				<Avatar
					userId={player.userId}
					version={player.avatarVersion}
					name={player.displayName}
					kind={player.kind}
				/>
				<span class="player-name">
					{player.kind === 'open' ? 'Open seat' : player.displayName}{player.isYou ? ' (you)' : ''}
				</span>
				{#if toFire}<span class="badge">To fire</span>{/if}
				{#if game.status === 'finished' && game.winner === player.seat}<span class="badge"
						>Winner</span
					>{/if}
			</li>
			{#if player.seat === 0}<li class="vs" aria-hidden="true">vs</li>{/if}
		{/each}
	</ul>
	<h1
		class="headline"
		class:win={game.status === 'finished' && game.winner === game.you}
		class:lose={game.status === 'finished' && game.you !== null && game.winner !== game.you}
	>
		{#if game.status === 'finished' && game.you !== null}
			<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
				{#if game.winner === game.you}
					<path
						d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"
						fill="currentColor"
					/>
				{:else}
					<path
						d="M4 15h16l-2 5H6zM11 4v10M11 4l7 7h-7"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					/>
				{/if}
			</svg>
		{/if}
		{headline}
	</h1>
	<p class="live" role="status" aria-live="polite">{announcement}</p>
	{#if game.status !== 'finished'}
		<p class="poll">
			{yourTurn
				? 'Your move.'
				: checking
					? 'Checking for updates…'
					: `Checks for ${game.status === 'waiting' ? 'a new player' : "your opponent's move"} every ${POLL_MS / 1000} seconds.`}
		</p>
	{/if}
</header>

<FormAlert message={form && 'message' in form ? form.message : undefined} />

{#if game.status === 'waiting'}
	<section class="waiting" aria-labelledby="waiting-title">
		<h2 id="waiting-title" class="visually-hidden">Waiting room</h2>
		{#if isCreator}
			<p>Send this page's address to a friend so they can join, or play the computer now.</p>
			<form
				method="POST"
				action="?/challengeAi"
				use:enhance={() => {
					busy = 'ai';
					return async ({ update }) => {
						await update();
						busy = null;
					};
				}}
			>
				<button class="button" type="submit" disabled={busy !== null} aria-busy={busy === 'ai'}>
					{busy === 'ai' ? 'Summoning the AI…' : 'Challenge AI'}
				</button>
			</form>
		{:else if data.user}
			<p>{game.players[0].displayName} is waiting for an opponent.</p>
			<form
				method="POST"
				action="?/join"
				use:enhance={() => {
					busy = 'join';
					return async ({ update }) => {
						await update();
						busy = null;
					};
				}}
			>
				<button class="button" type="submit" disabled={busy !== null} aria-busy={busy === 'join'}>
					{busy === 'join' ? 'Joining…' : 'Join this game'}
				</button>
			</form>
		{/if}
	</section>
{/if}

<Legend />

<div class="boards">
	{#if game.you !== null && them}
		<section class="target" aria-labelledby="target-title">
			<h2 id="target-title" tabindex="-1">Enemy waters</h2>
			<p class="hint">
				{#if yourTurn}
					Where you fire. Use the arrow keys to aim and Enter to fire, or tap a cell.
				{:else}
					Where you fire. Shots you've taken against {them.displayName ?? 'your opponent'}.
				{/if}
			</p>
			{#if them.board}
				<form
					method="POST"
					action="?/shoot#target-title"
					use:enhance={({ submitter }) => {
						const value = String((submitter as HTMLButtonElement | null)?.value ?? '');
						const [x, y] = value.split(',').map(Number);
						pending = { x, y };
						return async ({ update }) => {
							await update();
							pending = null;
							// SvelteKit moves focus to the top of the page after a successful action.
							// Put it back on the cell just fired at, or on this board's heading if
							// the cells are no longer buttons (it's now the opponent's turn).
							await tick();
							const cell = document.querySelector<HTMLElement>(`[data-cell="${value}"]`);
							(cell ?? document.getElementById('target-title'))?.focus({ preventScroll: true });
						};
					}}
				>
					<Board
						board={them.board}
						kind="target"
						caption="Enemy waters: {them.displayName}"
						interactive={yourTurn}
						{pending}
					/>
				</form>
				<FleetStatus board={them.board} label="Enemy fleet" />
			{:else}
				<p class="empty">The enemy fleet appears once a second player joins.</p>
			{/if}
		</section>
		<section class="own" aria-labelledby="own-title">
			<h2 id="own-title">Your fleet</h2>
			<p class="hint">Your ships and every shot fired at them.</p>
			{#if me?.board}
				<Board board={me.board} kind="own" caption="Your fleet: {me.displayName}" />
				<FleetStatus board={me.board} label="Your fleet" />
			{/if}
		</section>
	{:else}
		{#each game.players as player (player.seat)}
			<section aria-labelledby="seat-{player.seat}">
				<h2 id="seat-{player.seat}">{player.displayName ?? 'Open seat'}'s fleet</h2>
				{#if player.board}
					<Board board={player.board} kind="own" caption="{player.displayName}'s fleet" />
					<FleetStatus board={player.board} label="Fleet" />
				{:else}
					<p class="empty">Hidden until the game ends.</p>
				{/if}
			</section>
		{/each}
	{/if}
</div>

{#if game.status === 'finished'}
	<p class="over">
		This game is over and can no longer be changed.
		{#if youLost && game.you !== null}Better luck next time.{/if}
		<a href={resolve('/games/battleship')}>Start another game</a>.
	</p>
{/if}

<style>
	.back {
		margin-bottom: var(--space-2);
	}

	.room {
		margin-bottom: var(--space-3);
	}

	.players {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-2);
		list-style: none;
		padding: 0;
		margin: 0 0 var(--space-2);
	}

	.players li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.75rem 0.25rem 0.25rem;
		border: 2px solid transparent;
		border-radius: 999px;
		min-width: 0;
	}

	.players li.to-fire {
		border-color: var(--accent);
		background: var(--accent-light);
	}

	.players .vs {
		padding: 0;
		color: var(--muted);
		font-weight: 650;
	}

	.player-name {
		font-weight: 700;
		overflow-wrap: anywhere;
	}

	.badge {
		font-size: var(--text-small);
		font-weight: 750;
		color: var(--accent);
		white-space: nowrap;
	}

	.headline {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		font-size: clamp(1.75rem, 5vw, 3rem);
	}

	.headline.win {
		color: var(--accent);
	}

	.headline.lose {
		color: var(--danger);
	}

	.headline.win,
	.headline.lose {
		animation: arrive 0.6s ease-out;
	}

	.live {
		min-height: 1.6em;
		font-weight: 650;
		margin-bottom: 0.25rem;
	}

	.poll,
	.hint {
		color: var(--muted);
		font-size: var(--text-small);
		margin-bottom: var(--space-1);
	}

	.waiting {
		padding: var(--space-2);
		margin-bottom: var(--space-3);
		background: var(--accent-light);
		border-radius: var(--radius);
	}

	.waiting p {
		margin-bottom: var(--space-1);
	}

	.boards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-4);
		align-items: start;
	}

	.boards section {
		display: grid;
		gap: var(--space-1);
		min-width: 0;
	}

	.boards h2 {
		margin: 0;
	}

	.target {
		padding: var(--space-2);
		border: 2px solid var(--accent);
		border-radius: var(--radius);
	}

	.own {
		padding: var(--space-2);
		border: 1px solid var(--line);
		border-radius: var(--radius);
	}

	.empty {
		color: var(--muted);
	}

	.over {
		margin-top: var(--space-4);
		font-weight: 650;
	}

	@keyframes arrive {
		from {
			transform: translateY(-8px);
			opacity: 0;
		}
	}

	@media (max-width: 860px) {
		.boards {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 400px) {
		.target,
		.own {
			padding: var(--space-1);
		}
	}
</style>
