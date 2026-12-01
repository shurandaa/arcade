<script lang="ts">
	import { onDestroy } from 'svelte';

	interface Props {
		/** Form field name for the file. */
		name?: string;
		label?: string;
		/** URL of the avatar the user has now, shown until they pick a new picture. */
		currentSrc?: string | null;
		error?: string;
	}

	let { name = 'avatar', label = 'Avatar (optional)', currentSrc = null, error }: Props = $props();

	/** Preview circle, in CSS pixels. */
	const VIEW = 160;
	/** Size of the uploaded square. The server stores a 128 px copy. */
	const OUTPUT = 256;
	const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
	const MAX_BYTES = 2 * 1024 * 1024;

	let input: HTMLInputElement | undefined = $state();
	let image: HTMLImageElement | undefined = $state();
	let src = $state<string | null>(null);
	let natural = $state({ w: 0, h: 0 });
	let localError = $state('');

	// Zoom 1 fills the circle. Pan is -100…100 percent of how far the image can move each way.
	let zoom = $state(1);
	let panX = $state(0);
	let panY = $state(0);

	let scale = $derived(natural.w ? (VIEW / Math.min(natural.w, natural.h)) * zoom : 1);
	let maxX = $derived(Math.max(0, (natural.w * scale - VIEW) / 2));
	let maxY = $derived(Math.max(0, (natural.h * scale - VIEW) / 2));
	let tx = $derived((panX / 100) * maxX);
	let ty = $derived((panY / 100) * maxY);

	let id = $derived(`picker-${name}`);
	const clamp = (value: number) => Math.max(-100, Math.min(100, value));

	function choose() {
		const file = input?.files?.[0];
		localError = '';
		if (src) URL.revokeObjectURL(src);
		src = null;
		natural = { w: 0, h: 0 };
		if (!file) return;
		if (!TYPES.includes(file.type)) {
			localError = 'Use a PNG, JPEG, WebP, or GIF image.';
			return;
		}
		if (file.size > MAX_BYTES) {
			localError = 'The image must be 2 MB or smaller.';
			return;
		}
		zoom = 1;
		panX = 0;
		panY = 0;
		src = URL.createObjectURL(file);
	}

	function clear() {
		if (input) input.value = '';
		choose();
	}

	/** Forgets the chosen picture, for example after it has been saved. */
	export function reset() {
		clear();
	}

	// Dragging the preview moves the picture; the sliders below do the same for keyboard users.
	let drag: { x: number; y: number; panX: number; panY: number } | null = null;

	function startDrag(event: PointerEvent) {
		if (!src) return;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		drag = { x: event.clientX, y: event.clientY, panX, panY };
	}

	function moveDrag(event: PointerEvent) {
		if (!drag) return;
		if (maxX > 0) panX = clamp(drag.panX + ((event.clientX - drag.x) / maxX) * 100);
		if (maxY > 0) panY = clamp(drag.panY + ((event.clientY - drag.y) / maxY) * 100);
	}

	/**
	 * Draws the part of the picture inside the circle onto a square canvas.
	 * Returns `null` when no new picture was chosen.
	 */
	export async function cropped(): Promise<Blob | null> {
		if (!src || !image || !natural.w) return null;
		const canvas = document.createElement('canvas');
		canvas.width = OUTPUT;
		canvas.height = OUTPUT;
		const size = VIEW / scale;
		const sx = natural.w / 2 - tx / scale - size / 2;
		const sy = natural.h / 2 - ty / scale - size / 2;
		canvas.getContext('2d')!.drawImage(image, sx, sy, size, size, 0, 0, OUTPUT, OUTPUT);
		return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/webp', 0.9));
	}

	/** True when a picture has been chosen and passed the checks. */
	export function hasPicture() {
		return src !== null;
	}

	onDestroy(() => {
		if (src) URL.revokeObjectURL(src);
	});

	let message = $derived(localError || error);
</script>

<fieldset class="picker">
	<legend>{label}</legend>
	<div class="row">
		<div
			class="preview"
			class:movable={src !== null}
			style:--view="{VIEW}px"
			role="presentation"
			onpointerdown={startDrag}
			onpointermove={moveDrag}
			onpointerup={() => (drag = null)}
			onpointercancel={() => (drag = null)}
		>
			{#if src}
				<img
					bind:this={image}
					{src}
					alt="Preview of your new avatar"
					draggable="false"
					style:width="{natural.w * scale}px"
					style:height="{natural.h * scale}px"
					style:transform="translate(calc(-50% + {tx}px), calc(-50% + {ty}px))"
					onload={(e) => {
						const img = e.currentTarget as HTMLImageElement;
						natural = { w: img.naturalWidth, h: img.naturalHeight };
					}}
				/>
			{:else if currentSrc}
				<img class="current" src={currentSrc} alt="Your current avatar" />
			{:else}
				<span class="empty" aria-hidden="true">No picture</span>
			{/if}
		</div>

		<div class="controls">
			<label class="file">
				<span class="button secondary"
					>{src || currentSrc ? 'Choose another picture' : 'Choose a picture'}</span
				>
				<input
					bind:this={input}
					{id}
					type="file"
					{name}
					accept={TYPES.join(',')}
					aria-describedby="{id}-hint{message ? ` ${id}-error` : ''}"
					onchange={choose}
				/>
			</label>
			<p class="hint" id="{id}-hint">
				PNG, JPEG, WebP, or GIF, up to 2 MB. It's cropped to a circle.
			</p>

			{#if src}
				<p class="hint">Drag the picture, or use the sliders, to choose what shows.</p>
				<label>
					Zoom
					<input type="range" min="1" max="3" step="0.05" bind:value={zoom} />
				</label>
				<label>
					Left / right
					<input
						type="range"
						min="-100"
						max="100"
						step="1"
						bind:value={panX}
						disabled={maxX === 0}
					/>
				</label>
				<label>
					Up / down
					<input
						type="range"
						min="-100"
						max="100"
						step="1"
						bind:value={panY}
						disabled={maxY === 0}
					/>
				</label>
				<button class="link" type="button" onclick={clear}>Don't use this picture</button>
			{/if}
		</div>
	</div>
	{#if message}<p class="error" id="{id}-error" role="alert">{message}</p>{/if}
</fieldset>

<style>
	.picker {
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: var(--space-2);
		margin: 0 0 var(--space-2);
	}

	legend {
		font-weight: 650;
		padding: 0 0.25rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		align-items: flex-start;
	}

	.preview {
		position: relative;
		flex: none;
		width: var(--view);
		height: var(--view);
		border-radius: 50%;
		overflow: hidden;
		background: var(--surface);
		border: 2px solid var(--line);
		touch-action: none;
		display: grid;
		place-items: center;
	}

	.preview.movable {
		cursor: grab;
	}

	.preview.movable:active {
		cursor: grabbing;
	}

	.preview img {
		position: absolute;
		left: 50%;
		top: 50%;
		max-width: none;
		user-select: none;
		pointer-events: none;
	}

	.preview img.current {
		position: static;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.empty {
		color: var(--muted);
		font-size: var(--text-small);
	}

	.controls {
		display: grid;
		gap: var(--space-1);
		flex: 1 1 12rem;
		min-width: 0;
	}

	.controls label {
		display: grid;
		gap: 0.15rem;
		font-size: var(--text-small);
		font-weight: 650;
	}

	.file input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}

	.file:focus-within .button {
		outline: 3px solid var(--accent);
		outline-offset: 4px;
	}

	.hint {
		margin: 0;
		color: var(--muted);
		font-size: var(--text-small);
	}

	.error {
		margin: var(--space-1) 0 0;
		color: var(--danger);
		font-weight: 650;
		font-size: var(--text-small);
	}

	.link {
		justify-self: start;
		min-height: var(--target-size);
		padding: 0;
		background: none;
		border: 0;
		color: var(--accent);
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}
</style>
