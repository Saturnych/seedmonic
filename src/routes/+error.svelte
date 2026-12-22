<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.ts';
</script>

<div class="flex flex-col gap-3">
	<h1 class="text-2xl">{$t.errorTitle} {page.status}</h1>
	<p class="text-neutral-400">{page.error?.message}</p>
	<p>
		<button
			class="rounded-sm px-2 py-1 text-sm ring-orange-500 hover:text-neutral-100 focus:outline-none focus-visible:ring-2"
			on:click={() => window.history.back()}
		>
			{$t.goBack}
		</button>
	</p>
</div>
