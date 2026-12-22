<script lang="ts">
	import type { Lang } from '#lib/types.ts';
	import {
		assessEntropy,
		inspectPhrase,
		isPublishedPhrase,
		type PhraseInspection
	} from '#lib/crypto/mnemonic.ts';
	import { deriveWallet } from '#lib/crypto/derive.ts';
	import {
		detectAddress,
		ethChecksumOk,
		hostnameFromInput,
		loadLists,
		lookupChain,
		matchAddress,
		matchDomain,
		type ChainStat
	} from '#lib/crypto/scam.ts';
	import { t } from '#lib/i18n/index.ts';
	import { online } from '#lib/network.ts';
	import LangSelect from '#lib/components/LangSelect.svelte';
	import PhraseField from '#lib/components/PhraseField.svelte';
	import SecretWarning from '#lib/components/SecretWarning.svelte';

	let phrase = '';
	let lang: Lang | 'auto' = 'auto';
	let inspection: PhraseInspection | null = null;

	let lookup = '';
	let lookupKey = '';
	let lookupBusy = false;

	let chainStats: ChainStat[] = [];
	let chainKey = '';
	let chainBusy = false;

	$: lookupMessage = lookupKey ? $t[lookupKey as keyof typeof $t] : '';
	$: chainMessage = chainKey ? $t[chainKey as keyof typeof $t] : '';

	function checkPhrase() {
		inspection = inspectPhrase(phrase, lang);
	}

	async function checkLookup() {
		lookupKey = '';
		if (!$online) {
			lookupKey = 'lookupNeedsNetwork';
			return;
		}
		lookupBusy = true;
		try {
			const lists = await loadLists();
			const host = hostnameFromInput(lookup);
			if (host) {
				const matched = matchDomain(host, lists);
				lookupKey = matched === 'blacklist' ? 'domainBlocked' : 'domainClear';
				return;
			}
			const kind = detectAddress(lookup);
			if (!kind) {
				lookupKey = 'addressInvalid';
				return;
			}
			if (kind === 'eth' && !ethChecksumOk(lookup)) {
				lookupKey = 'addressChecksumBad';
				return;
			}
			lookupKey = matchAddress(lookup, lists) ? 'addressSanctioned' : 'addressClear';
		} catch {
			lookupKey = 'listFailed';
		} finally {
			lookupBusy = false;
		}
	}

	async function checkChain() {
		chainKey = '';
		chainStats = [];
		if (!$online) {
			chainKey = 'chainNeedsNetwork';
			return;
		}
		const inspected = inspectPhrase(phrase, lang);
		inspection = inspected;
		if (!inspected.valid || !inspected.lang) {
			chainKey = 'resultInvalid';
			return;
		}
		chainBusy = true;
		try {
			const wallet = deriveWallet(phrase, inspected.lang);
			chainStats = await lookupChain(wallet);
			chainKey = chainStats.some((item) => item.txCount > 0) ? 'chainUsed' : 'chainEmpty';
		} catch {
			chainKey = 'chainFailed';
		} finally {
			chainBusy = false;
		}
	}

	$: published = inspection ? isPublishedPhrase(phrase) : false;
	$: risk = inspection?.entropy ? assessEntropy(inspection.entropy) : null;
</script>

<div class="flex max-w-3xl flex-col gap-8">
	<h1 class="text-2xl">{$t.scamTitle}</h1>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg">{$t.scamGuide}</h2>
		<ul class="flex list-disc flex-col gap-2 pl-5 text-sm text-neutral-400">
			<li>{$t.guideSupport}</li>
			<li>{$t.guideGifted}</li>
			<li>{$t.guideWallet}</li>
			<li>{$t.guideBalance}</li>
		</ul>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg">{$t.scamPhrase}</h2>
		<SecretWarning />
		<LangSelect bind:lang allowAuto />
		<PhraseField bind:value={phrase} placeholder={$t.phrasePlaceholder} />
		<button
			type="button"
			class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900"
			on:click={checkPhrase}
		>
			{$t.check}
		</button>
		{#if inspection}
			<p>{inspection.valid ? $t.resultValid : $t.resultInvalid}</p>
			{#if published}<p class="text-sm text-orange-200">{$t.publishedPhrase}</p>{/if}
			{#if risk?.weak}<p class="text-sm text-orange-200">{$t.weakEntropy}</p>{/if}
			{#if inspection.valid && !published && !risk?.weak}
				<p class="text-sm text-neutral-400">{$t.phraseLooksOrdinary}</p>
			{/if}
		{/if}
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg">{$t.scamLookup}</h2>
		{#if !$online}<p class="text-sm text-neutral-400">{$t.lookupNeedsNetwork}</p>{/if}
		<input
			class="w-full rounded-sm bg-neutral-800/60 px-3 py-2 placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
			bind:value={lookup}
			placeholder={$t.lookupPlaceholder}
			autocomplete="off"
			spellcheck="false"
		/>
		<button
			type="button"
			class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900 disabled:opacity-40"
			disabled={!$online || lookupBusy}
			on:click={checkLookup}
		>
			{lookupBusy ? $t.listLoading : $t.lookupAction}
		</button>
		{#if lookupMessage}<p class="text-sm text-neutral-300">{lookupMessage}</p>{/if}
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg">{$t.scamChain}</h2>
		<p class="text-sm text-neutral-400">{$t.chainExplain}</p>
		{#if !$online}<p class="text-sm text-neutral-400">{$t.chainNeedsNetwork}</p>{/if}
		<button
			type="button"
			class="w-fit rounded-sm bg-orange-500/90 px-3 py-1 text-neutral-900 disabled:opacity-40"
			disabled={!$online || chainBusy}
			on:click={checkChain}
		>
			{$t.chainAction}
		</button>
		{#if chainMessage}<p class="text-sm text-neutral-300">{chainMessage}</p>{/if}
		{#each chainStats as stat}
			<div class="border-t border-neutral-800 py-2 text-sm">
				<div>{stat.label}: {stat.address}</div>
				<div class="text-neutral-400">
					{$t.txCount}: {stat.txCount} · {$t.balance}: {stat.balance} · {stat.source}
				</div>
			</div>
		{/each}
	</section>
</div>
