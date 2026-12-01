<script lang="ts">
	import { enhance } from '$app/forms';
	import AuthField from '#lib/components/auth/AuthField.svelte';
	import AvatarPicker from '#lib/components/auth/AvatarPicker.svelte';
	import FormAlert from '#lib/components/auth/FormAlert.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import PageIntro from '#lib/components/layout/PageIntro.svelte';
	import type { SubmitFunction } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let user = $derived(data.user!);
	let busy = $state<'name' | 'avatar' | 'remove' | null>(null);
	let picker: AvatarPicker | undefined = $state();

	const saved: Record<string, string> = {
		name: 'Display name saved.',
		avatar: 'New avatar saved.',
		removed: 'Avatar removed.'
	};

	const track =
		(kind: 'name' | 'avatar' | 'remove'): SubmitFunction =>
		async ({ formData, cancel }) => {
			if (kind === 'avatar') {
				const blob = await picker?.cropped();
				if (blob) formData.set('avatar', blob, 'avatar.webp');
				else if (!picker?.hasPicture()) return cancel();
			}
			busy = kind;
			return async ({ result, update }) => {
				await update({ reset: kind !== 'name' });
				// Once saved, show the new avatar as the current one instead of the cropping controls.
				if (result.type === 'success' && kind === 'avatar') picker?.reset();
				busy = null;
			};
		};

	let currentSrc = $derived(
		user.avatarVersion ? `/avatars/${user.id}?v=${user.avatarVersion}` : null
	);
</script>

<svelte:head>
	<title>Your profile | The Arcade</title>
</svelte:head>

<div class="profile">
	<PageIntro eyebrow="Account" title="Your profile.">Change how other players see you.</PageIntro>

	<div class="card">
		<Avatar
			userId={user.id}
			version={user.avatarVersion}
			name={user.displayName}
			decorative={false}
		/>
		<div>
			<p class="name">{user.displayName}</p>
			<p class="email">{data.email}</p>
		</div>
	</div>

	<p class="saved" role="status">
		{form && 'saved' in form && form.saved ? saved[form.saved] : ''}
	</p>
	{#if data.avatarFailed && !form}
		<FormAlert
			message="Your account was created, but the picture couldn't be used. Try another one below."
		/>
	{/if}

	<section aria-labelledby="avatar-title">
		<h2 id="avatar-title">Avatar</h2>
		<form
			method="POST"
			action="?/avatar"
			enctype="multipart/form-data"
			use:enhance={track('avatar')}
		>
			<AvatarPicker
				bind:this={picker}
				label="Picture"
				{currentSrc}
				error={form && 'fieldErrors' in form ? form.fieldErrors?.avatar : undefined}
			/>
			<button class="button" type="submit" disabled={busy !== null} aria-busy={busy === 'avatar'}>
				{busy === 'avatar' ? 'Saving…' : 'Save avatar'}
			</button>
		</form>
		{#if user.avatarVersion}
			<form method="POST" action="?/removeAvatar" use:enhance={track('remove')}>
				<button
					class="button secondary"
					type="submit"
					disabled={busy !== null}
					aria-busy={busy === 'remove'}
				>
					{busy === 'remove' ? 'Removing…' : 'Remove avatar'}
				</button>
			</form>
		{/if}
	</section>

	<section aria-labelledby="name-title">
		<h2 id="name-title">Display name</h2>
		<form method="POST" action="?/name" use:enhance={track('name')}>
			<AuthField
				label="Display name"
				name="displayName"
				autocomplete="nickname"
				maxlength={30}
				required
				hint="Shown to other players, including in games you've already played."
				value={form && 'displayName' in form ? form.displayName : user.displayName}
				error={form && 'fieldErrors' in form ? form.fieldErrors?.displayName : undefined}
			/>
			<button class="button" type="submit" disabled={busy !== null} aria-busy={busy === 'name'}>
				{busy === 'name' ? 'Saving…' : 'Save name'}
			</button>
		</form>
	</section>
</div>

<style>
	.profile {
		max-width: 36rem;
	}

	.card {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		margin-bottom: var(--space-2);
	}

	.card p {
		margin: 0;
	}

	.name {
		font-weight: 750;
	}

	.email {
		color: var(--muted);
		font-size: var(--text-small);
	}

	.saved {
		min-height: 1.6em;
		color: var(--accent);
		font-weight: 650;
	}

	section {
		margin-bottom: var(--space-4);
	}

	section form + form {
		margin-top: var(--space-1);
	}
</style>
