<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import LocaleSwitch from '#lib/components/LocaleSwitch.svelte';
	import NetworkBadge from '#lib/components/NetworkBadge.svelte';

	const links = [
		{ href: '/', key: 'navHome' },
		{ href: '/bip39', key: 'navWords' },
		{ href: '/phrase', key: 'navPhrase' },
		{ href: '/entropy', key: 'navEntropy' },
		{ href: '/derive', key: 'navDerive' },
		{ href: '/generate', key: 'navGenerate' },
		{ href: '/recover', key: 'navRecover' },
		{ href: '/scam', key: 'navScam' }
	] as const;
</script>

<div class="flex flex-col gap-3 py-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<a href="/" class="text-neutral-200">seedmonic</a>
		<div class="flex items-center gap-4">
			<NetworkBadge />
			<LocaleSwitch />
		</div>
	</div>
	<nav class="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-neutral-50/40">
		{#each links as link, i}
			<span class="inline-flex items-baseline">
				{#if i > 0}
					<span class="mr-3 text-neutral-50/20" aria-hidden="true">|</span>
				{/if}
				<a href={link.href} class="hover:text-neutral-200">{$t[link.key]}</a>
			</span>
		{/each}
	</nav>
</div>
