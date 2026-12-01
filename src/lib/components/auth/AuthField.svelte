<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		label: string;
		name: string;
		hint?: string;
		error?: string;
	}

	let { label, name, hint, error, ...rest }: Props = $props();
	let id = $derived(`field-${name}`);
	let describedBy = $derived(
		[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
	);
</script>

<div class="field">
	<label for={id}>{label}</label>
	{#if hint}<p class="hint" id="{id}-hint">{hint}</p>{/if}
	<input
		{id}
		{name}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedBy}
		{...rest}
	/>
	{#if error}<p class="error" id="{id}-error">{error}</p>{/if}
</div>

<style>
	.field {
		display: grid;
		gap: 0.25rem;
		margin-bottom: var(--space-2);
	}

	label {
		font-weight: 650;
	}

	input {
		min-height: var(--target-size);
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--muted);
		border-radius: var(--radius);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		width: 100%;
	}

	input[aria-invalid='true'] {
		border: 2px solid var(--danger);
	}

	.hint,
	.error {
		margin: 0;
		font-size: var(--text-small);
	}

	.hint {
		color: var(--muted);
	}

	.error {
		color: var(--danger);
		font-weight: 650;
	}
</style>
