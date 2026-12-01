<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { navItems } from '#lib/data/site.ts';

	interface Props {
		user: { id: string; displayName: string } | null;
	}

	let { user }: Props = $props();

	// Route ids ('/', '/2048', ...) match nav items directly. Battleship stays highlighted inside a game.
	let currentRoute = $derived(page.route.id);
	const isCurrent = (href: string) =>
		href === currentRoute || (href !== '/' && currentRoute?.startsWith(`${href}/`));
</script>

<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
	<div class="bar">
		<nav class="navigation" aria-label="Main navigation">
			<a class="brand" href={resolve('/')}>
				<img src={asset('mark.svg')} width="32" height="32" alt="" />
				<span>The Arcade <small>Shuran Zhao’s corner</small></span>
			</a>
			<ul>
				{#each navItems as item (item.href)}
					<li>
						<a href={resolve(item.href)} aria-current={isCurrent(item.href) ? 'page' : undefined}
							>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</nav>
		<div class="account" aria-label="Account">
			{#if user}
				<p class="who">
					<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
						<circle cx="12" cy="8" r="4" fill="currentColor" />
						<path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor" />
					</svg>
					<span><span class="visually-hidden">Logged in as </span>{user.displayName}</span>
				</p>
				<form method="POST" action={resolve('/logout')}>
					<button class="link-button" type="submit">Log out</button>
				</form>
			{:else}
				<a href={resolve('/login')} aria-current={currentRoute === '/login' ? 'page' : undefined}
					>Log in</a
				>
				<a
					class="signup"
					href={resolve('/register')}
					aria-current={currentRoute === '/register' ? 'page' : undefined}>Sign up</a
				>
			{/if}
		</div>
	</div>
</header>

<style>
	.skip-link {
		position: fixed;
		top: -6rem;
		left: 1rem;
		padding: 1rem;
		background: var(--paper);
		z-index: 5;
	}

	.skip-link:focus {
		top: 0.5rem;
	}

	.site-header {
		position: sticky;
		top: 0;
		z-index: 2;
		background: var(--paper);
		border-bottom: 1px solid var(--line);
	}

	.bar {
		max-width: var(--page-width);
		margin: auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--space-2);
		padding-right: var(--space-4);
	}

	.navigation {
		flex: 1 1 auto;
		padding: var(--space-2) var(--space-4);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-1) var(--space-3);
	}

	.account {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		font-size: var(--text-small);
	}

	.account a,
	.link-button {
		display: inline-flex;
		align-items: center;
		min-height: var(--target-size);
		padding: 0.5rem 0.75rem;
		border-radius: var(--radius);
		color: var(--accent);
		font: inherit;
		font-weight: 650;
	}

	.link-button {
		background: none;
		border: 1px solid var(--line);
		cursor: pointer;
	}

	.link-button:hover,
	.account a:hover {
		background: var(--surface);
	}

	.account .signup {
		background: var(--accent);
		color: var(--paper);
		text-decoration: none;
	}

	.account .signup:hover {
		background: var(--ink);
	}

	.who {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		margin: 0;
		font-weight: 650;
		max-width: 14rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.who span {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	form {
		margin: 0;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		color: var(--ink);
		font-weight: 750;
		text-decoration: none;
		min-height: var(--target-size);
	}

	.brand small {
		display: block;
		color: var(--muted);
		font-size: 0.75rem;
		font-weight: 400;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		list-style: none;
		padding: 0;
		margin: 0;
		gap: var(--space-1);
	}

	li a {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: var(--target-size);
		padding: 0.5rem 0.85rem;
		border-radius: var(--radius);
		text-decoration: none;
		color: var(--ink);
	}

	li a:hover {
		background: var(--surface);
	}

	a[aria-current='page'] {
		background: var(--accent-light);
		color: var(--accent);
		font-weight: 700;
	}

	@media (max-width: 700px) {
		.bar {
			padding: 0 var(--space-2) var(--space-1);
		}

		.account {
			width: 100%;
			justify-content: flex-end;
		}

		.navigation {
			padding: var(--space-1) var(--space-2);
			flex-direction: column;
			align-items: flex-start;
			gap: 0;
		}

		ul {
			width: 100%;
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 0;
		}

		li a {
			padding: 0.5rem 0.25rem;
			font-size: var(--text-small);
		}
	}

	@media (max-height: 500px) {
		.site-header {
			position: static;
		}
	}
</style>
