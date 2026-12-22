<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import { LANGS } from '#lib/crypto/mnemonic.ts';
	import { t } from '#lib/i18n/index.ts';

	export let lang: Lang | 'auto' = 'en';
	export let allowAuto = false;
</script>

<label class="flex flex-wrap items-center gap-2 text-sm text-neutral-400">
	<span>{$t.language}</span>
	<select
		class="rounded-sm bg-neutral-800 px-2 py-1 text-neutral-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
		bind:value={lang}
	>
		{#if allowAuto}
			<option value="auto">{$t.autoLang}</option>
		{/if}
		{#each LANGS as code}
			<option value={code}>{code}</option>
		{/each}
	</select>
</label>
