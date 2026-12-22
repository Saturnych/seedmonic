<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import { entropyToPhrase, phraseToEntropy } from '#lib/crypto/mnemonic.ts';
	import { t } from '#lib/i18n/index.ts';
	import LangSelect from '#lib/components/LangSelect.svelte';
	import PhraseField from '#lib/components/PhraseField.svelte';
	import SecretWarning from '#lib/components/SecretWarning.svelte';

	let lang: Lang | 'auto' = 'en';
	let entropy = '';
	let phrase = '';
	let fromEntropy = '';
	let fromPhrase = '';
	let error = '';

	function toPhrase() {
		error = '';
		fromEntropy = '';
		try {
			if (lang === 'auto') lang = 'en';
			fromEntropy = entropyToPhrase(entropy, lang);
		} catch (err) {
			error = err instanceof Error ? err.message : 'error';
		}
	}

	function toEntropy() {
		error = '';
		fromPhrase = '';
		try {
			if (lang === 'auto') lang = 'en';
			fromPhrase = phraseToEntropy(phrase, lang);
		} catch (err) {
			error = err instanceof Error ? err.message : 'error';
		}
	}
</script>

<div class="flex max-w-3xl flex-col gap-6">
	<h1 class="text-2xl">{$t.entropyTitle}</h1>
	<SecretWarning />
	<LangSelect bind:lang />

	<section class="flex flex-col gap-3">
		<h2 class="text-lg">{$t.entropyToPhrase}</h2>
		<input
			class="ym-hide-content ym-disable-keys w-full rounded-sm bg-neutral-800/60 px-3 py-2 placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
			bind:value={entropy}
			placeholder={$t.entropyPlaceholder}
			autocomplete="off"
			spellcheck="false"
		/>
		<button
			type="button"
			class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900"
			on:click={toPhrase}
		>
			{$t.convert}
		</button>
		{#if fromEntropy}<p class="ym-hide-content break-words">{fromEntropy}</p>{/if}
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg">{$t.phraseToEntropy}</h2>
		<PhraseField bind:value={phrase} placeholder={$t.phrasePlaceholder} />
		<button
			type="button"
			class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900"
			on:click={toEntropy}
		>
			{$t.convert}
		</button>
		{#if fromPhrase}<p class="break-all">{fromPhrase}</p>{/if}
	</section>

	{#if error}<p class="text-sm text-orange-200">{error}</p>{/if}
</div>
