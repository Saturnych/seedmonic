<script lang="ts">
	import { t } from '#lib/i18n/index.ts';

	const tools = [
		{ href: '/bip39', title: 'toolWords', text: 'toolWordsText' },
		{ href: '/phrase', title: 'toolPhrase', text: 'toolPhraseText' },
		{ href: '/entropy', title: 'toolEntropy', text: 'toolEntropyText' },
		{ href: '/derive', title: 'toolDerive', text: 'toolDeriveText' },
		{ href: '/generate', title: 'toolGenerate', text: 'toolGenerateText' },
		{ href: '/recover', title: 'toolRecover', text: 'toolRecoverText' },
		{ href: '/scam', title: 'toolScam', text: 'toolScamText' }
	] as const;
</script>

<div class="flex flex-col gap-6">
	<header class="flex flex-col gap-3">
		<h1 class="text-2xl">{$t.homeTitle}</h1>
		<p class="max-w-2xl text-neutral-400">{$t.homeLead}</p>
		<p class="max-w-2xl rounded-sm bg-orange-400/10 px-3 py-2 text-sm text-orange-200/80">
			{$t.homeWarning}
		</p>
	</header>

	<section class="grid gap-3 sm:grid-cols-2">
		{#each tools as tool}
			<a
				href={tool.href}
				class="rounded-sm bg-neutral-800/40 px-4 py-3 ring-orange-500 hover:bg-neutral-800/70 focus:outline-none focus-visible:ring-2"
			>
				<h2 class="text-lg text-neutral-100">{$t[tool.title]}</h2>
				<p class="mt-1 text-sm text-neutral-400">{$t[tool.text]}</p>
			</a>
		{/each}
	</section>
</div>
