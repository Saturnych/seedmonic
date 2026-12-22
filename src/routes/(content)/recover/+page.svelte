<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import { detectLang, lastWordCandidates, splitWords } from '#lib/crypto/mnemonic.ts';
	import { t } from '#lib/i18n/index.ts';
	import LangSelect from '#lib/components/LangSelect.svelte';
	import PhraseField from '#lib/components/PhraseField.svelte';
	import SecretWarning from '#lib/components/SecretWarning.svelte';

	let phrase = '';
	let lang: Lang | 'auto' = 'auto';
	let candidates: string[] = [];
	let error = '';

	function recover() {
		error = '';
		candidates = [];
		const words = splitWords(phrase);
		const resolved = lang === 'auto' ? detectLang(words) : lang;
		if (!resolved) {
			error = $t.resultInvalid;
			return;
		}
		try {
			candidates = lastWordCandidates(phrase, resolved);
		} catch (err) {
			error = err instanceof Error ? err.message : 'error';
		}
	}
</script>

<div class="flex max-w-3xl flex-col gap-4">
	<h1 class="text-2xl">{$t.recoverTitle}</h1>
	<p class="text-sm text-neutral-400">{$t.recoverHint}</p>
	<SecretWarning />
	<LangSelect bind:lang allowAuto />
	<PhraseField bind:value={phrase} placeholder={$t.recoverPlaceholder} />
	<button
		type="button"
		class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900"
		on:click={recover}
	>
		{$t.recoverAction}
	</button>
	{#if error}<p class="text-sm text-orange-200">{error}</p>{/if}
	{#if candidates.length}
		<p class="text-sm text-neutral-400">{$t.recoverCount}: {candidates.length}</p>
		<div class="columns-2 gap-4 sm:columns-4">
			{#each candidates as word}
				<div class="py-0.5">{word}</div>
			{/each}
		</div>
	{/if}
</div>
