<script lang="ts">
	import { t } from '#lib/i18n/index.ts';

	export let label: string;
	export let value: string;
	export let secret = false;

	let copied = false;

	async function copy() {
		await navigator.clipboard.writeText(value);
		copied = true;
		setTimeout(() => (copied = false), 1200);
	}
</script>

<div
	class="flex flex-col gap-1 border-b border-neutral-800 py-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
>
	<div class="min-w-0">
		<div class="text-sm text-neutral-500">{label}</div>
		<div class="break-all {secret ? 'ym-hide-content' : ''}">{value}</div>
	</div>
	<button
		type="button"
		class="shrink-0 rounded-sm px-2 py-1 text-sm text-neutral-400 ring-orange-500 hover:text-neutral-200 focus:outline-none focus-visible:ring-2"
		on:click={copy}
	>
		{copied ? $t.copied : $t.copy}
	</button>
</div>
