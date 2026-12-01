<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { isYourTurn, matchup, statusText } from '#lib/battleship/status.ts';
	import type { GameSummary } from '#lib/battleship/types.ts';
	import Avatar from '#lib/components/Avatar.svelte';

	interface Props {
		games: GameSummary[];
		/** `join` shows a Join button instead of an Open link. */
		action?: 'open' | 'join';
		canJoin?: boolean;
		empty: string;
	}

	let { games, action = 'open', canJoin = false, empty }: Props = $props();
	let joining = $state<string | null>(null);

	/** The host for open games, your opponent for your games, both players otherwise. */
	const faces = (game: GameSummary) =>
		action === 'join'
			? [game.players[0]]
			: game.you !== null
				? [game.players[1 - game.you]]
				: game.players;

	const updated = (iso: string) =>
		new Date(iso).toLocaleString(undefined, {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit'
		});
</script>

{#if games.length === 0}
	<p class="empty">{empty}</p>
{:else}
	<ul class="games">
		{#each games as game (game.id)}
			<li class:your-turn={isYourTurn(game)}>
				<div class="faces">
					{#each faces(game) as player (player.seat)}
						<Avatar
							userId={player.userId}
							version={player.avatarVersion}
							name={player.displayName}
							kind={player.kind}
						/>
					{/each}
				</div>
				<div class="details">
					<p class="matchup">
						{action === 'join' ? `Hosted by ${game.players[0].displayName}` : matchup(game)}
					</p>
					<p class="meta">
						<span class="badge {game.status}">{statusText(game)}</span>
						{#if game.vsAi}<span>AI opponent</span>{/if}
						<span>{game.moves} {game.moves === 1 ? 'shot' : 'shots'}</span>
						<span>Updated <time datetime={game.updatedAt}>{updated(game.updatedAt)}</time></span>
					</p>
				</div>
				{#if action === 'join'}
					{#if canJoin}
						<form
							method="POST"
							action="?/join"
							use:enhance={() => {
								joining = game.id;
								return async ({ update }) => {
									await update();
									joining = null;
								};
							}}
						>
							<input type="hidden" name="gameId" value={game.id} />
							<button
								class="button"
								type="submit"
								disabled={joining !== null}
								aria-busy={joining === game.id}
							>
								{joining === game.id ? 'Joining…' : 'Join'}
								<span class="visually-hidden">game hosted by {game.players[0].displayName}</span>
							</button>
						</form>
					{/if}
				{:else}
					<a class="button secondary" href={resolve('/games/battleship/[id]', { id: game.id })}>
						{game.status === 'finished' ? 'View' : isYourTurn(game) ? 'Fire' : 'Open'}
						<span class="visually-hidden">game: {matchup(game)}, {statusText(game)}</span>
					</a>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.games {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: var(--space-1);
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-1) var(--space-2);
		padding: var(--space-2);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--paper);
	}

	li.your-turn {
		border-left: 6px solid var(--accent);
	}

	p {
		margin: 0;
	}

	.faces {
		display: flex;
	}

	.faces :global(.avatar + .avatar) {
		margin-left: -12px;
		box-shadow: 0 0 0 2px var(--paper);
	}

	.details {
		flex: 1 1 12rem;
		min-width: 0;
	}

	.matchup {
		font-weight: 700;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem var(--space-2);
		color: var(--muted);
		font-size: var(--text-small);
	}

	.badge {
		font-weight: 700;
		color: var(--ink);
	}

	.badge.active {
		color: var(--accent);
	}

	.empty {
		padding: var(--space-2);
		border: 1px dashed var(--line);
		border-radius: var(--radius);
		color: var(--muted);
		max-width: none;
	}
</style>
