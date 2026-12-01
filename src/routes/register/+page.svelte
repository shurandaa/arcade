<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import AuthField from '#lib/components/auth/AuthField.svelte';
	import AvatarPicker from '#lib/components/auth/AvatarPicker.svelte';
	import FormAlert from '#lib/components/auth/FormAlert.svelte';
	import PageIntro from '#lib/components/layout/PageIntro.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let submitting = $state(false);
	let picker: AvatarPicker | undefined = $state();
</script>

<svelte:head>
	<title>Create an account | The Arcade</title>
</svelte:head>

<div class="auth">
	<PageIntro eyebrow="Account" title="Sign up."
		>An account keeps track of your Battleship games across devices.</PageIntro
	>

	<form
		method="POST"
		enctype="multipart/form-data"
		use:enhance={async ({ formData }) => {
			submitting = true;
			// Upload only the cropped square, not the original photo.
			const blob = await picker?.cropped();
			if (blob) formData.set('avatar', blob, 'avatar.webp');
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		<FormAlert message={form?.message} />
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
			label="Display name"
			name="displayName"
			autocomplete="nickname"
			maxlength={30}
			hint="Shown to other players. Leave blank to use the start of your email."
			value={form?.displayName ?? ''}
			error={form?.fieldErrors?.displayName}
		/>
		<AuthField
			label="Password"
			name="password"
			type="password"
			autocomplete="new-password"
			minlength={8}
			required
			hint="At least 8 characters."
			error={form?.fieldErrors?.password}
		/>
		<AuthField
			label="Confirm password"
			name="confirm"
			type="password"
			autocomplete="new-password"
			required
			error={form?.fieldErrors?.confirm}
		/>
		<AvatarPicker bind:this={picker} error={form?.fieldErrors?.avatar} />
		<button class="button" type="submit" disabled={submitting} aria-busy={submitting}>
			{submitting ? 'Creating account…' : 'Create account'}
		</button>
		<p class="switch">Already have an account? <a href={resolve('/login')}>Log in</a>.</p>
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
