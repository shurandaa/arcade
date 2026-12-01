<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import AuthField from '#lib/components/auth/AuthField.svelte';
	import FormAlert from '#lib/components/auth/FormAlert.svelte';
	import PageIntro from '#lib/components/layout/PageIntro.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);
</script>

<svelte:head>
	<title>Log in | The Arcade</title>
</svelte:head>

<div class="auth">
	<PageIntro eyebrow="Account" title="Log in."
		>Log in to create Battleship games and play against friends or the AI.</PageIntro
	>

	<form
		method="POST"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		<FormAlert message={form?.message} />
		<input type="hidden" name="next" value={data.next} />
		<AuthField
			label="Email"
			name="email"
			type="email"
			autocomplete="email"
			required
			value={form?.email ?? ''}
			error={form?.fieldErrors?.email}
		/>
		<AuthField
			label="Password"
			name="password"
			type="password"
			autocomplete="current-password"
			required
			error={form?.fieldErrors?.password}
		/>
		<button class="button" type="submit" disabled={submitting} aria-busy={submitting}>
			{submitting ? 'Logging in…' : 'Log in'}
		</button>
		<p class="switch">New here? <a href={resolve('/register')}>Create an account</a>.</p>
	</form>
</div>

<style>
	.auth {
		max-width: 28rem;
	}

	.switch {
		margin-top: var(--space-3);
	}
</style>
