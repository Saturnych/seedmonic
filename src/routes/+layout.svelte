<script lang="ts">
	import { onMount } from 'svelte';
	import { dev } from '$app/environment';
	import { page } from '$app/stores';
	import Metrika from '$lib/components/Metrika.svelte';
	import Transition from '$lib/components/Transition.svelte';
	import Head from '$lib/components/Head.svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { initLocale, locale } from '$lib/i18n';
	import { initNetwork } from '$lib/network';
	import '$lib/crypto/polyfill';
	import '../app.css';

	let { children } = $props();

	onMount(() => {
		initLocale();
		initNetwork();
	});

	$effect(() => {
		if (typeof document !== 'undefined') document.documentElement.lang = $locale;
	});
</script>

<Head />

{#if !dev}
	<Metrika />
{/if}

<div class="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-2 px-4 pb-12 font-mono sm:px-8 sm:pb-16">
	<header>
		<Header />
	</header>

	<main class="flex h-full flex-1 flex-col pt-[4vh] pb-6">
		<Transition pathname={$page.url?.pathname || '/'}>
			{@render children()}
		</Transition>
	</main>

	<footer>
		<Footer />
	</footer>
</div>
