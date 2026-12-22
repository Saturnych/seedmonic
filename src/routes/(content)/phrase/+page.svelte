<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import { inspectPhrase, type PhraseInspection } from '#lib/crypto/mnemonic.ts';
	import { t } from '#lib/i18n/index.ts';
	import LangSelect from '#lib/components/LangSelect.svelte';
	import PhraseField from '#lib/components/PhraseField.svelte';
	import SecretWarning from '#lib/components/SecretWarning.svelte';

	let phrase = '';
	let lang: Lang | 'auto' = 'auto';
	let result: PhraseInspection | null = null;

	function check() {
		result = inspectPhrase(phrase, lang);
	}
</script>

<div class="flex max-w-3xl flex-col gap-4">
	<h1 class="text-2xl">{$t.phraseTitle}</h1>
	<SecretWarning />
	<LangSelect bind:lang allowAuto />
	<PhraseField bind:value={phrase} placeholder={$t.phrasePlaceholder} />
	<button
		type="button"
		class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900 hover:bg-orange-400"
		on:click={check}
	>
		{$t.check}
	</button>

	{#if result}
		<div class="flex flex-col gap-3">
			<p class={result.valid ? 'text-orange-300' : 'text-neutral-200'}>
				{result.valid ? $t.resultValid : $t.resultInvalid}
			</p>
			{#if !result.lengthOk}<p class="text-sm text-neutral-400">{$t.badLength}</p>{/if}
			{#if result.unknown.length}
				<p class="text-sm text-neutral-400">{$t.unknownWords}: {result.unknown.join(', ')}</p>
			{/if}
			{#if result.lengthOk && !result.unknown.length && !result.checksumOk}
				<p class="text-sm text-neutral-400">{$t.badChecksum}</p>
			{/if}
			{#if result.lang}<p class="text-sm text-neutral-500">{$t.language}: {result.lang}</p>{/if}
			{#if result.entropy}
				<p class="break-all text-sm">
					<span class="text-neutral-500">{$t.entropyLabel}: </span>{result.entropy}
				</p>
			{/if}
			{#if result.bits}
				<p class="break-all text-sm">
					<span class="text-neutral-500">{$t.bitsLabel}: </span>{result.bits}
				</p>
			{/if}
			{#if result.rows.length}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<thead class="text-neutral-500">
							<tr>
								<th class="py-1 pr-3">{$t.wordLabel}</th>
								<th class="py-1 pr-3">{$t.indexLabel}</th>
								<th class="py-1">{$t.bitsLabel}</th>
							</tr>
						</thead>
						<tbody>
							{#each result.rows as row}
								<tr class="border-t border-neutral-800">
									<td class="py-1 pr-3">{row.word}</td>
									<td class="py-1 pr-3">{row.index ?? '—'}</td>
									<td class="py-1">{row.bits ?? '—'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</div>
	{/if}
</div>
