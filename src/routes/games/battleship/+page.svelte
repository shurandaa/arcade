<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import FormAlert from '#lib/components/auth/FormAlert.svelte';
	import GameList from '#lib/components/battleship/GameList.svelte';
	import PageIntro from '#lib/components/layout/PageIntro.svelte';
	import type { GameLists } from '#lib/battleship/types.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let creating = $state(false);

	const POLL_MS = 15_000;
	/** Newer lists from polling. Shown instead of the page data once they arrive. */
	let live = $state<GameLists | null>(null);

	// A fresh page load (after creating or joining) replaces whatever polling found.
	$effect(() => {
		void data.lists;
		live = null;
	});

	async function refreshLists() {
		try {
			const res = await fetch('/games/battleship/lists', { cache: 'no-store' });
			if (res.ok) live = (await res.json()) as GameLists;
		} catch {
			// Keep showing the last lists; the next tick tries again.
		}
	}

	// Polling: keep the open games and your games current without reloading the page.
	$effect(() => {
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible') void refreshLists();
		}, POLL_MS);
		const onVisible = () => document.visibilityState === 'visible' && void refreshLists();
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', onVisible);
		};
	});
</script>

<svelte:head>
	<title>Battleship | The Arcade</title>
</svelte:head>

<PageIntro eyebrow="Game 03 / Two players, hidden fleets" title="Battleship.">
	Each player gets a 10 × 10 sea with five ships placed at random. Whoever joins a game fires first,
	then you take turns; the first to sink the whole fleet wins. While you wait, the page checks for
	your opponent's move every 10 seconds, and this list refreshes every 15.
</PageIntro>

<FormAlert message={form?.message} />

<section class="start" aria-labelledby="start-title">
	<h2 id="start-title">Start a game</h2>
	{#if data.user}
		<form
			method="POST"
			action="?/create"
			use:enhance={() => {
				creating = true;
				return async ({ update }) => {
					await update();
					creating = false;
				};
			}}
		>
			<button class="button" type="submit" disabled={creating} aria-busy={creating}>
				{creating ? 'Placing fleets…' : 'New game'}
			</button>
		</form>
		<p class="note">Share the game with a friend, or challenge the AI while you wait.</p>
	{:else}
		<p>
			<a href="{resolve('/login')}?next=/games/battleship">Log in</a> or
			<a href={resolve('/register')}>create an account</a> to start or join a game. Guests can watch finished
			games below.
		</p>
	{/if}
</section>

{#await data.lists}
	<div class="lists" aria-busy="true">
		<p role="status">Loading games…</p>
		{#each ['Your games', 'Open games', 'Recently finished'] as title (title)}
			<section>
				<h2>{title}</h2>
				<div class="skeleton" aria-hidden="true"></div>
				<div class="skeleton" aria-hidden="true"></div>
			</section>
		{/each}
	</div>
{:then lists}
	{#if !lists.ok}
		<div class="error" role="alert">
			<p><strong>Couldn't load games.</strong> {lists.message}</p>
			<button class="button secondary" type="button" onclick={() => invalidateAll()}
				>Try again</button
			>
		</div>
	{:else}
		<div class="lists">
			{#if data.user}
				<section aria-labelledby="mine-title">
					<h2 id="mine-title">Your games</h2>
					<GameList
						games={(live ?? lists.value).mine}
						empty="You haven't played yet. Start a new game or join an open one."
					/>
				</section>
			{/if}
			<section aria-labelledby="open-title">
				<h2 id="open-title">Open games</h2>
				<GameList
					games={(live ?? lists.value).waiting}
					action="join"
					canJoin={data.user !== null}
					empty="No one is waiting for an opponent right now."
				/>
			</section>
			<section aria-labelledby="finished-title">
				<h2 id="finished-title">Recently finished</h2>
				<GameList games={(live ?? lists.value).finished} empty="No games have finished yet." />
			</section>
		</div>
	{/if}
{/await}

<style>
	.start {
		margin-bottom: var(--space-4);
	}

	.note {
		margin-top: var(--space-1);
		color: var(--muted);
		font-size: var(--text-small);
	}

	.lists {
		display: grid;
		gap: var(--space-4);
	}

	.skeleton {
		height: 4.5rem;
		margin-bottom: var(--space-1);
		border-radius: var(--radius);
		background: linear-gradient(90deg, var(--surface), var(--surface-strong), var(--surface));
		background-size: 200% 100%;
		animation: shimmer 1.2s linear infinite;
	}

	.error {
		padding: var(--space-2);
		border-left: 4px solid var(--danger);
		background: var(--danger-light);
	}

	@keyframes shimmer {
		to {
			background-position: -200% 0;
		}
	}
</style>
