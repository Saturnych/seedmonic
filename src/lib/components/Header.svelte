<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { t } from '$lib/i18n';
	import LocaleSwitch from '$lib/components/LocaleSwitch.svelte';
	import NetworkBadge from '$lib/components/NetworkBadge.svelte';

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

	let nav: HTMLElement | undefined;

	function syncSeparators() {
		if (!nav) return;
		const items = [...nav.querySelectorAll<HTMLElement>('[data-nav-item]')];
		const separators = items.map((item) => item.querySelector<HTMLElement>('[data-nav-separator]'));

		for (const separator of separators) {
			if (separator) separator.hidden = false;
		}

		for (let pass = 0; pass < 4; pass += 1) {
			let lineTop = items[0]?.offsetTop ?? 0;
			let changed = false;
			for (let i = 1; i < items.length; i += 1) {
				const item = items[i];
				const separator = separators[i];
				if (item.offsetTop > lineTop + 1) {
					if (separator && !separator.hidden) {
						separator.hidden = true;
						changed = true;
					}
					lineTop = item.offsetTop;
				}
			}
			if (!changed) break;
		}
	}

	async function scheduleSync() {
		await tick();
		requestAnimationFrame(() => syncSeparators());
	}

	onMount(() => {
		scheduleSync();
		const observer = new ResizeObserver(() => syncSeparators());
		if (nav) observer.observe(nav);
		window.addEventListener('resize', syncSeparators);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', syncSeparators);
		};
	});

	$: if ($t) scheduleSync();
</script>

<div class="flex flex-col gap-3 py-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<a href="/" class="text-neutral-200">seedmonic</a>
		<div class="flex items-center gap-4">
			<NetworkBadge />
			<LocaleSwitch />
		</div>
	</div>
	<nav bind:this={nav} class="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-neutral-50/40">
		{#each links as link, i}
			<span class="inline-flex items-baseline" data-nav-item>
				{#if i > 0}
					<span class="mr-3 text-neutral-50/20" data-nav-separator aria-hidden="true">|</span>
				{/if}
				<a href={link.href} class="hover:text-neutral-200">{$t[link.key]}</a>
			</span>
		{/each}
	</nav>
</div>
