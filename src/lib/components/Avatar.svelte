<script lang="ts">
	import type { PlayerKind } from '#lib/battleship/types.ts';

	interface Props {
		userId: string | null;
		version: number | null;
		name: string | null;
		kind?: PlayerKind;
		size?: number;
		/** Leave the name out of the alt text when it's already written next to the avatar. */
		decorative?: boolean;
	}

	let { userId, version, name, kind = 'human', size = 50, decorative = true }: Props = $props();
	let failed = $state(false);
	let src = $derived(userId && version ? `/avatars/${userId}?v=${version}` : null);
	let initials = $derived(
		(name ?? '?')
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part[0]!.toUpperCase())
			.join('') || '?'
	);
	let alt = $derived(decorative ? '' : `${name ?? 'Player'}'s avatar`);
</script>

<!-- Always exactly `size` × `size` pixels (50 × 50 by default), with initials when there's no picture. -->
<span class="avatar" class:ai={kind === 'ai'} class:open={kind === 'open'} style:--size="{size}px">
	{#if src && !failed}
		<img {src} {alt} width={size} height={size} loading="lazy" onerror={() => (failed = true)} />
	{:else if kind === 'ai'}
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<rect
				x="5"
				y="8"
				width="14"
				height="11"
				rx="3"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			/>
			<path
				d="M12 4v4M9 13h.01M15 13h.01"
				stroke="currentColor"
				stroke-width="2.5"
				stroke-linecap="round"
			/>
		</svg>
		{#if !decorative}<span class="visually-hidden">{name}</span>{/if}
	{:else}
		<span aria-hidden={decorative ? 'true' : undefined}>{kind === 'open' ? '?' : initials}</span>
	{/if}
</span>

<style>
	.avatar {
		flex: none;
		display: inline-grid;
		place-items: center;
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		overflow: hidden;
		background: var(--accent-light);
		color: var(--accent);
		font-weight: 750;
		font-size: calc(var(--size) * 0.38);
		border: 1px solid var(--line);
	}

	.ai {
		background: var(--surface-strong);
		color: var(--ink);
	}

	.open {
		background: var(--surface);
		color: var(--muted);
		border-style: dashed;
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	svg {
		width: 60%;
		height: 60%;
	}
</style>
