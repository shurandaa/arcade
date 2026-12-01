<script lang="ts">
	interface Props {
		message?: string;
	}
	let { message }: Props = $props();
</script>

<div role="alert" aria-atomic="true">
	{#if message}<p class="alert">{message}</p>{/if}
</div>

<style>
	.alert {
		margin: 0 0 var(--space-2);
		padding: var(--space-1) var(--space-2);
		border-left: 4px solid var(--danger);
		background: var(--danger-light);
		color: var(--ink);
		font-weight: 650;
	}
</style>
