<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import { generatePhrase } from '#lib/crypto/mnemonic.ts';
	import { t } from '#lib/i18n/index.ts';
	import LangSelect from '#lib/components/LangSelect.svelte';
	import SecretWarning from '#lib/components/SecretWarning.svelte';
	import CopyValue from '#lib/components/CopyValue.svelte';

	let lang: Lang | 'auto' = 'en';
	let words: 12 | 24 = 12;
	let phrase = '';
	let entropy = '';

	function generate() {
		if (lang === 'auto') lang = 'en';
		const created = generatePhrase(words, lang);
		phrase = created.phrase;
		entropy = created.entropy;
	}
</script>

<div class="flex max-w-3xl flex-col gap-4">
	<h1 class="text-2xl">{$t.generateTitle}</h1>
	<SecretWarning />
	<p class="text-sm text-neutral-400">{$t.generateWarning}</p>
	<LangSelect bind:lang />
	<div class="flex gap-2">
		<button
			type="button"
			class="rounded-sm px-2 py-1 text-sm ring-orange-500 {words === 12
				? 'bg-orange-500/90 text-neutral-900'
				: 'bg-neutral-800 text-neutral-300'}"
			on:click={() => (words = 12)}
		>
			{$t.words12}
		</button>
		<button
			type="button"
			class="rounded-sm px-2 py-1 text-sm {words === 24
				? 'bg-orange-500/90 text-neutral-900'
				: 'bg-neutral-800 text-neutral-300'}"
			on:click={() => (words = 24)}
		>
			{$t.words24}
		</button>
	</div>
	<button
		type="button"
		class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900"
		on:click={generate}
	>
		{$t.generateAction}
	</button>
	{#if phrase}
		<CopyValue label={$t.phraseTitle} value={phrase} secret />
		<CopyValue label={$t.entropyLabel} value={entropy} secret />
	{/if}
</div>
