<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { page } from '$app/state';

	let { title, gtagId }: { title: string; gtagId: string } = $props();

	onMount(async () => {
		if (!browser) return;
		title = title ?? document.title;
	});

	$effect(() => {
		if (typeof gtag !== 'undefined') {
			gtag('config', gtagId, {
				page_title: title,
				page_path: page.url.pathname
			});
		}
	});
</script>

<svelte:head>
	<script async src="https://www.googletagmanager.com/gtag/js?id={gtagId}">
	</script>
	<script>
		window.dataLayer = window.dataLayer || [];
		function gtag() {
			window.dataLayer.push(arguments);
		}
		gtag('js', new Date());
		gtag('config', '{gtagId}');
	</script>
</svelte:head>
