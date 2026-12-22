<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import { inspectPhrase } from '#lib/crypto/mnemonic.ts';
	import { deriveWallet, type DerivedWallet } from '#lib/crypto/derive.ts';
	import { t } from '#lib/i18n/index.ts';
	import LangSelect from '#lib/components/LangSelect.svelte';
	import PhraseField from '#lib/components/PhraseField.svelte';
	import SecretWarning from '#lib/components/SecretWarning.svelte';
	import CopyValue from '#lib/components/CopyValue.svelte';

	let phrase = '';
	let passphrase = '';
	let lang: Lang | 'auto' = 'auto';
	let wallet: DerivedWallet | null = null;
	let error = '';
	let showSeed = false;

	function derive() {
		error = '';
		wallet = null;
		showSeed = false;
		const inspected = inspectPhrase(phrase, lang);
		if (!inspected.valid || !inspected.lang) {
			error = $t.resultInvalid;
			return;
		}
		try {
			wallet = deriveWallet(phrase, inspected.lang, passphrase);
		} catch (err) {
			error = err instanceof Error ? err.message : 'error';
		}
	}
</script>

<div class="flex max-w-3xl flex-col gap-4">
	<h1 class="text-2xl">{$t.deriveTitle}</h1>
	<SecretWarning />
	<LangSelect bind:lang allowAuto />
	<PhraseField bind:value={phrase} placeholder={$t.phrasePlaceholder} />
	<input
		class="ym-hide-content ym-disable-keys w-full rounded-sm bg-neutral-800/60 px-3 py-2 placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
		type="password"
		bind:value={passphrase}
		placeholder={$t.passphrase}
		autocomplete="off"
	/>
	<button
		type="button"
		class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900"
		on:click={derive}
	>
		{$t.deriveAction}
	</button>
	{#if error}<p class="text-sm text-orange-200">{error}</p>{/if}
	{#if wallet}
		<div>
			{#if showSeed}
				<CopyValue label={$t.seedLabel} value={wallet.seed} secret />
			{:else}
				<button
					type="button"
					class="py-2 text-sm text-neutral-400 hover:text-neutral-200"
					on:click={() => (showSeed = true)}
				>
					{$t.showSeed}
				</button>
			{/if}
			<CopyValue label={$t.btc44} value={wallet.btc44} />
			<CopyValue label={$t.btc49} value={wallet.btc49} />
			<CopyValue label={$t.btc84} value={wallet.btc84} />
			<CopyValue label={$t.eth} value={wallet.eth} />
		</div>
	{/if}
</div>
